"""
Phase 2: Preprocessing pipeline for support ticket data.

Loads raw CSV tickets, filters to English, cleans text, and saves
the result to data/processed/cleaned_tickets.csv.

Run from the project root:
    python src/preprocessing/preprocess.py
"""

import re
import string
from pathlib import Path

import nltk
import pandas as pd
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
# Resolve project root whether this script is run from project root or elsewhere.
PROJECT_ROOT = Path(__file__).resolve().parents[2]

RAW_DATA_PATH = PROJECT_ROOT / "data" / "raw" / "aa_dataset-tickets-multi-lang-5-2-50-version.csv"
PROCESSED_DATA_PATH = PROJECT_ROOT / "data" / "processed" / "cleaned_tickets.csv"

def download_nltk_resources() -> None:
    """
    Download NLTK data needed for stopword removal and lemmatization.

    NLTK keeps language resources (stopwords, WordNet) separate from the library.
    This function ensures those files exist on your machine before preprocessing.
    """
    resources = ("stopwords", "wordnet", "omw-1.4")
    for resource in resources:
        nltk.download(resource, quiet=True)


# Download NLTK resources first, then load tools used for every ticket.
download_nltk_resources()
STOP_WORDS = set(stopwords.words("english"))
LEMMATIZER = WordNetLemmatizer()


def load_raw_data(path: Path = RAW_DATA_PATH) -> pd.DataFrame:
    """
    Step 1: Load the dataset from CSV.

    Each row is one support ticket; each column is a field (subject, body, queue, etc.).
    """
    if not path.exists():
        raise FileNotFoundError(
            f"Raw dataset not found at {path}.\n"
            "Download aa_dataset-tickets-multi-lang-5-2-50-version.csv from Hugging Face "
            "and place it in data/raw/."
        )

    df = pd.read_csv(path, low_memory=False)
    print(f"[Step 1] Loaded {len(df):,} rows from {path.name}")
    return df


def filter_english_tickets(df: pd.DataFrame) -> pd.DataFrame:
    """
    Step 2: Keep only English tickets.

    The 'language' column marks each ticket as English ('en') or German ('de').
    We normalize to lowercase so 'EN', 'en', and 'En' are treated the same.
    """
    english_mask = df["language"].astype(str).str.strip().str.lower() == "en"
    df_en = df.loc[english_mask].copy()

    print(f"[Step 2] English tickets kept : {len(df_en):,}")
    print(f"         Non-English removed  : {len(df) - len(df_en):,}")
    return df_en


def merge_subject_and_body(df: pd.DataFrame) -> pd.DataFrame:
    """
    Step 3: Merge subject and body into one text column.

    Both fields contain useful words for classification. Combining them gives
    the model the full ticket message in a single column called 'text'.
    """
    df = df.copy()

    # Replace missing subject/body with empty strings so merge still works.
    subject = df["subject"].fillna("").astype(str).str.strip()
    body = df["body"].fillna("").astype(str).str.strip()

    # Join with a space. If one field is empty, we still keep the other.
    df["text"] = (subject + " " + body).str.strip()

    print("[Step 3] Created merged 'text' column from subject + body")
    return df


def remove_duplicate_tickets(df: pd.DataFrame) -> pd.DataFrame:
    """
    Step 4: Remove duplicate tickets.

    Duplicates are identified by identical merged text. Keeping one copy avoids
    training the model on the same ticket multiple times.
    """
    before = len(df)
    df = df.drop_duplicates(subset=["text"], keep="first").copy()
    removed = before - len(df)

    print(f"[Step 4] Duplicate tickets removed : {removed:,}")
    print(f"         Rows remaining           : {len(df):,}")
    return df


def handle_missing_values(df: pd.DataFrame) -> pd.DataFrame:
    """
    Step 5: Handle missing values.

    Strategy:
    - Drop rows with empty merged text (no usable ticket content).
    - Drop rows missing 'queue' or 'priority' (we need these labels later).
    - Fill remaining optional text columns with empty strings for consistency.
    """
    df = df.copy()
    before = len(df)

    # Remove tickets with no text after merging subject and body.
    df = df[df["text"].str.len() > 0]

    # Remove rows missing routing or priority labels.
    df = df.dropna(subset=["queue", "priority"])

    # Optional columns: fill missing values so the CSV is clean and consistent.
    optional_text_cols = ["subject", "body", "answer", "type"]
    for col in optional_text_cols:
        if col in df.columns:
            df[col] = df[col].fillna("")

    after = len(df)
    print(f"[Step 5] Rows dropped due to missing values : {before - after:,}")
    print(f"         Rows remaining                    : {after:,}")
    return df


def to_lowercase(text: str) -> str:
    """Step 6: Convert text to lowercase."""
    return text.lower()


def remove_punctuation(text: str) -> str:
    """
    Step 7: Remove punctuation.

    Punctuation marks (!, ?, ., etc.) usually do not help text classification,
    so we strip them and keep only letters, numbers, and spaces.
    """
    # Replace each punctuation character with a space (keeps word boundaries).
    text = text.translate(str.maketrans(string.punctuation, " " * len(string.punctuation)))
    # Collapse multiple spaces into one.
    return re.sub(r"\s+", " ", text).strip()


def remove_stopwords(text: str) -> str:
    """
    Step 8: Remove stopwords using NLTK.

    Stopwords are very common words (the, is, at, etc.) that carry little
    meaning for classification. Removing them reduces noise.
    """
    words = text.split()
    filtered = [word for word in words if word not in STOP_WORDS]
    return " ".join(filtered)


def lemmatize_text(text: str) -> str:
    """
    Step 9: Lemmatize the text.

    Lemmatization reduces words to their base form:
    'running' -> 'run', 'issues' -> 'issue'.
    This helps the model treat different forms of the same word as one.
    """
    words = text.split()
    lemmas = [LEMMATIZER.lemmatize(word) for word in words]
    return " ".join(lemmas)


def preprocess_text(text: str) -> str:
    """
    Apply all text-cleaning steps (6–9) to a single ticket string.

    Order matters: lowercase -> remove punctuation -> stopwords -> lemmatize.
    """
    text = to_lowercase(text)
    text = remove_punctuation(text)
    text = remove_stopwords(text)
    text = lemmatize_text(text)
    return text


def apply_text_preprocessing(df: pd.DataFrame) -> pd.DataFrame:
    """
    Run text preprocessing on every row and store the result in 'cleaned_text'.
    """
    df = df.copy()
    df["cleaned_text"] = df["text"].apply(preprocess_text)

    # Drop rows where cleaning removed everything (very rare edge case).
    before = len(df)
    df = df[df["cleaned_text"].str.len() > 0].copy()

    print("[Steps 6–9] Applied lowercase, punctuation removal, stopwords, lemmatization")
    if before - len(df) > 0:
        print(f"            Rows dropped (empty after cleaning): {before - len(df):,}")
    print(f"            Final row count: {len(df):,}")
    return df


def select_output_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Keep columns useful for the next phases (modeling and routing).

    - cleaned_text : preprocessed ticket text (model input)
    - text         : merged raw text (for reference/debugging)
    - queue        : department routing label
    - priority     : urgency label
    - type         : ticket type (incident, request, etc.)
    """
    columns_to_keep = ["cleaned_text", "text", "queue", "priority", "type"]
    return df[columns_to_keep].copy()


def save_cleaned_data(df: pd.DataFrame, path: Path = PROCESSED_DATA_PATH) -> None:
    """
    Step 10: Save cleaned data to data/processed/cleaned_tickets.csv.
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(path, index=False)
    print(f"[Step 10] Saved {len(df):,} cleaned tickets to {path}")


def run_preprocessing_pipeline(
    raw_path: Path = RAW_DATA_PATH,
    output_path: Path = PROCESSED_DATA_PATH,
) -> pd.DataFrame:
    """
    Run the full preprocessing pipeline from raw CSV to cleaned CSV.

    Returns the cleaned DataFrame so other scripts or notebooks can reuse it.
    """
    df = load_raw_data(raw_path)
    df = filter_english_tickets(df)
    df = merge_subject_and_body(df)
    df = remove_duplicate_tickets(df)
    df = handle_missing_values(df)
    df = apply_text_preprocessing(df)
    df = select_output_columns(df)
    save_cleaned_data(df, output_path)

    print("\nPreprocessing complete.")
    return df


if __name__ == "__main__":
    run_preprocessing_pipeline()
