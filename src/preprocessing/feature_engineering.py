"""
Phase 3: Feature engineering for support ticket data.

Loads cleaned tickets, converts text to TF-IDF features, splits into
train/test sets, and saves feature matrices and labels as pickle files.

Run from the project root:
    python src/preprocessing/feature_engineering.py
"""

import pickle
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parents[2]

CLEANED_DATA_PATH = PROJECT_ROOT / "data" / "processed" / "cleaned_tickets.csv"
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"

X_TRAIN_PATH = PROCESSED_DIR / "X_train.pkl"
X_TEST_PATH = PROCESSED_DIR / "X_test.pkl"
Y_CATEGORY_TRAIN_PATH = PROCESSED_DIR / "y_category_train.pkl"
Y_CATEGORY_TEST_PATH = PROCESSED_DIR / "y_category_test.pkl"
Y_PRIORITY_TRAIN_PATH = PROCESSED_DIR / "y_priority_train.pkl"
Y_PRIORITY_TEST_PATH = PROCESSED_DIR / "y_priority_test.pkl"

# Fixed random seed so the same train/test split is reproduced every run.
RANDOM_STATE = 42
TEST_SIZE = 0.2


def load_cleaned_data(path: Path = CLEANED_DATA_PATH) -> pd.DataFrame:
    """
    Step 1: Load the cleaned dataset produced in Phase 2.

    We use 'cleaned_text' as input because stopwords, punctuation, and
    lemmatization were already applied during preprocessing.
    """
    if not path.exists():
        raise FileNotFoundError(
            f"Cleaned dataset not found at {path}.\n"
            "Run Phase 2 first: python src/preprocessing/preprocess.py"
        )

    df = pd.read_csv(path)
    print(f"[Step 1] Loaded {len(df):,} cleaned tickets from {path.name}")
    return df


def extract_features_and_labels(df: pd.DataFrame) -> tuple[pd.Series, pd.Series, pd.Series]:
    """
    Step 2: Separate text features from target labels.

    - X (text)     : cleaned ticket text used for TF-IDF
    - y_category   : 'queue' column (which department handles the ticket)
    - y_priority   : 'priority' column (how urgent the ticket is)
    """
    text = df["cleaned_text"].astype(str)
    y_category = df["queue"]
    y_priority = df["priority"]

    print("[Step 2] Extracted text, category (queue), and priority labels")
    print(f"         Unique categories : {y_category.nunique()}")
    print(f"         Unique priorities : {y_priority.nunique()}")
    return text, y_category, y_priority


def split_train_test(
    text: pd.Series,
    y_category: pd.Series,
    y_priority: pd.Series,
) -> tuple:
    """
    Step 3: Split data into training and testing sets.

    80% train / 20% test is a common default.
    stratify=y_category keeps class proportions similar in both splits,
    which helps when some departments have fewer tickets than others.
    """
    (
        text_train,
        text_test,
        y_category_train,
        y_category_test,
        y_priority_train,
        y_priority_test,
    ) = train_test_split(
        text,
        y_category,
        y_priority,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y_category,
    )

    print(f"[Step 3] Train/test split ({int((1 - TEST_SIZE) * 100)}/{int(TEST_SIZE * 100)})")
    print(f"         Training samples : {len(text_train):,}")
    print(f"         Testing samples  : {len(text_test):,}")
    return (
        text_train,
        text_test,
        y_category_train,
        y_category_test,
        y_priority_train,
        y_priority_test,
    )


def build_tfidf_features(text_train: pd.Series, text_test: pd.Series):
    """
    Step 4: Convert ticket text into TF-IDF features.

    TF-IDF (Term Frequency–Inverse Document Frequency) turns each ticket
    into a numeric vector:
    - High value  -> word appears often in this ticket but rarely overall
    - Low value   -> word is common across many tickets (less informative)

    Important: fit ONLY on training text to avoid data leakage from the test set.
    """
    vectorizer = TfidfVectorizer(
        max_features=10000,  # keep the 10,000 most useful words
        ngram_range=(1, 2),  # use single words and word pairs (e.g. "password reset")
        min_df=2,            # ignore words that appear in fewer than 2 tickets
    )

    # Learn vocabulary and IDF weights from training data only.
    X_train = vectorizer.fit_transform(text_train)

    # Apply the same vocabulary to test data (no refitting).
    X_test = vectorizer.transform(text_test)

    save_pickle(vectorizer, PROCESSED_DIR / "tfidf_vectorizer.pkl")

    print("[Step 4] Built TF-IDF features")
    print(f"         Vocabulary size  : {len(vectorizer.vocabulary_):,}")
    print(f"         X_train shape    : {X_train.shape}")
    print(f"         X_test shape     : {X_test.shape}")
    return X_train, X_test


def save_pickle(obj, path: Path) -> None:
    """Save a Python object to disk using the pickle format (.pkl)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as file:
        pickle.dump(obj, file)


def save_feature_artifacts(
    X_train,
    X_test,
    y_category_train,
    y_category_test,
    y_priority_train,
    y_priority_test,
) -> None:
    """
    Step 5: Save train/test features and labels to data/processed/.

    Pickle files store Python objects (matrices, Series) so later scripts
    can load them quickly without rebuilding TF-IDF from scratch.
    """
    save_pickle(X_train, X_TRAIN_PATH)
    save_pickle(X_test, X_TEST_PATH)
    save_pickle(y_category_train, Y_CATEGORY_TRAIN_PATH)
    save_pickle(y_category_test, Y_CATEGORY_TEST_PATH)
    save_pickle(y_priority_train, Y_PRIORITY_TRAIN_PATH)
    save_pickle(y_priority_test, Y_PRIORITY_TEST_PATH)

    print("[Step 5] Saved feature and label files:")
    print(f"         {X_TRAIN_PATH.name}")
    print(f"         {X_TEST_PATH.name}")
    print(f"         {Y_CATEGORY_TRAIN_PATH.name}")
    print(f"         {Y_CATEGORY_TEST_PATH.name}")
    print(f"         {Y_PRIORITY_TRAIN_PATH.name}")
    print(f"         {Y_PRIORITY_TEST_PATH.name}")


def run_feature_engineering_pipeline(
    cleaned_path: Path = CLEANED_DATA_PATH,
) -> None:
    """
    Run the full Phase 3 pipeline: load -> split -> TF-IDF -> save.

    No model training happens here; we only prepare numeric inputs
    and labels for the training phase.
    """
    df = load_cleaned_data(cleaned_path)
    text, y_category, y_priority = extract_features_and_labels(df)

    (
        text_train,
        text_test,
        y_category_train,
        y_category_test,
        y_priority_train,
        y_priority_test,
    ) = split_train_test(text, y_category, y_priority)

    X_train, X_test = build_tfidf_features(text_train, text_test)

    save_feature_artifacts(
        X_train,
        X_test,
        y_category_train,
        y_category_test,
        y_priority_train,
        y_priority_test,
    )

    print("\nFeature engineering complete.")


if __name__ == "__main__":
    run_feature_engineering_pipeline()
