import streamlit as st
import pandas as pd
from src.routing.routing_engine import route_ticket

# ==========================================
# PAGE CONFIGURATION & THEME
# ==========================================
st.set_page_config(
    page_title="Support Ticket Intelligence System",
    page_icon="🎫",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for Premium Glassmorphism & SaaS Design
st.markdown("""
<style>
    /* Global styles and typography */
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    
    html, body, [data-testid="stAppViewContainer"] {
        font-family: 'Inter', sans-serif;
        background-color: #0D0E12;
        color: #E2E8F0;
    }
    
    /* Sidebar styling */
    [data-testid="stSidebar"] {
        background-color: #13151C;
        border-right: 1px solid #222530;
    }
    
    /* Top Header Badges */
    .badge-container {
        display: flex;
        gap: 8px;
        margin-top: 12px;
        margin-bottom: 24px;
        flex-wrap: wrap;
    }
    .badge {
        background: rgba(30, 41, 59, 0.7);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 500;
        color: #94A3B8;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    .badge-gradient {
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(147, 51, 234, 0.2) 100%);
        border: 1px solid rgba(147, 51, 234, 0.3);
        color: #C084FC;
    }

    /* Cards - Glassmorphism Architecture */
    .glass-card {
        background: rgba(19, 21, 28, 0.7);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 20px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .glass-card:hover {
        border-color: rgba(147, 51, 234, 0.3);
        box-shadow: 0 10px 30px -15px rgba(147, 51, 234, 0.2);
        transform: translateY(-2px);
    }
    
    /* Metric Card Grid Layout */
    .metric-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
        margin-bottom: 24px;
    }
    .metric-subcard {
        background: rgba(30, 33, 44, 0.4);
        border: 1px solid rgba(255, 255, 255, 0.03);
        border-radius: 12px;
        padding: 16px;
        text-align: left;
    }
    .metric-label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #64748B;
        margin-bottom: 6px;
    }
    .metric-value {
        font-size: 20px;
        font-weight: 600;
        color: #F8FAFC;
    }
    
    /* Section Subheadings */
    .section-title {
        font-size: 14px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #94A3B8;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    /* Custom Progress Elements */
    .progress-wrapper {
        margin-bottom: 12px;
    }
    .progress-header {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        margin-bottom: 6px;
    }
    .progress-bar-bg {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 8px;
        height: 8px;
        overflow: hidden;
    }
    .progress-bar-fill {
        height: 100%;
        border-radius: 8px;
        transition: width 0.8s ease-out;
    }

    /* Reasoning Checklist items */
    .reason-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 10px;
        font-size: 14px;
        color: #CBD5E1;
    }
    .reason-icon {
        color: #10B981;
        font-weight: bold;
    }
    
    /* Base configuration overrides for native inputs */
    div[data-testid="stForm"] {
        border: none !important;
        padding: 0 !important;
    }
    textarea {
        background-color: rgba(13, 14, 18, 0.7) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 12px !important;
        color: #F8FAFC !important;
    }
    textarea:focus {
        border-color: #6366F1 !important;
        box-shadow: 0 0 0 1px #6366F1 !important;
    }
    
    /* Button Premium Styling */
    .stButton>button {
        background: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%) !important;
        color: white !important;
        border: none !important;
        padding: 12px 24px !important;
        font-weight: 600 !important;
        border-radius: 10px !important;
        width: 100% !important;
        transition: all 0.3s ease !important;
        box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3) !important;
    }
    .stButton>button:hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4) !important;
    }
    
    /* Footer */
    .app-footer {
        text-align: center;
        padding: 40px 0 20px 0;
        font-size: 12px;
        color: #475569;
        letter-spacing: 0.5px;
    }
</style>
""", unsafe_allow_html=True)

# ==========================================
# SIDEBAR NAVIGATION & INFO
# ==========================================
with st.sidebar:
    st.markdown("<div style='padding: 10px 0;'><h2 style='margin:0; font-size:20px; font-weight:700; color:#F8FAFC;'>Core Engine</h2></div>", unsafe_allow_html=True)
    st.markdown("---")
    
    st.markdown("<p style='font-size:13px; color:#94A3B8; line-height:1.6;'>This enterprise SaaS node utilizes high-performance NLP vectorizers coupled with ensemble classification architecture to parse, evaluate, and assign production incoming vectors asynchronously.</p>", unsafe_allow_html=True)
    
    st.markdown("<div style='margin-top:24px;' class='section-title'>Model Information</div>", unsafe_allow_html=True)
    st.markdown("""
    <div style='background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 12px; border-radius: 8px; margin-bottom: 12px;'>
        <div style='font-size:11px; color:#64748B; text-transform:uppercase;'>Category Model</div>
        <div style='font-size:13px; color:#E2E8F0; font-weight:500;'>Random Forest Ensemble</div>
    </div>
    <div style='background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 12px; border-radius: 8px; margin-bottom: 12px;'>
        <div style='font-size:11px; color:#64748B; text-transform:uppercase;'>Priority Model</div>
        <div style='font-size:13px; color:#E2E8F0; font-weight:500;'>Random Forest Ensemble</div>
    </div>
    <div style='background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 12px; border-radius: 8px;'>
        <div style='font-size:11px; color:#64748B; text-transform:uppercase;'>Vectorizer Matrix</div>
        <div style='font-size:13px; color:#E2E8F0; font-weight:500;'>TF-IDF Tokenizer</div>
    </div>
    """, unsafe_allow_html=True)
    
    st.markdown("<div style='margin-top:24px;' class='section-title'>Dataset Metadata</div>", unsafe_allow_html=True)
    st.markdown("""
    <div style='display: flex; flex-direction: column; gap: 8px;'>
        <div style='display:flex; justify-content:between; font-size:13px;'><span style='color:#64748B;'>Train Volume</span><span style='color:#F8FAFC; font-weight:600; margin-left:auto;'>16,338 tickets</span></div>
        <div style='display:flex; justify-content:between; font-size:13px;'><span style='color:#64748B;'>Target Classes</span><span style='color:#F8FAFC; font-weight:600; margin-left:auto;'>10 Categories</span></div>
        <div style='display:flex; justify-content:between; font-size:13px;'><span style='color:#64748B;'>Priority Brackets</span><span style='color:#F8FAFC; font-weight:600; margin-left:auto;'>3 Classes</span></div>
    </div>
    """, unsafe_allow_html=True)

# ==========================================
# MAIN APP HEADER
# ==========================================
st.markdown("<h1 style='font-size: 32px; font-weight: 700; margin-bottom: 4px; color: #F8FAFC;'>🎫 Support Ticket Intelligence System</h1>", unsafe_allow_html=True)
st.markdown("<p style='font-size: 16px; color: #94A3B8; margin-bottom: 4px;'>AI-powered customer support ticket classification and intelligent routing.</p>", unsafe_allow_html=True)

st.markdown("""
<div class="badge-container">
    <div class="badge badge-gradient">Machine Learning</div>
    <div class="badge">Random Forest</div>
    <div class="badge">TF-IDF NLP</div>
</div>
""", unsafe_allow_html=True)

# ==========================================
# LAYOUT SPLIT
# ==========================================
col_left, col_right = st.columns([1.1, 1.3], gap="large")

with col_left:
    st.markdown("<div class='section-title'>📥 Inbound Payload Pipeline</div>", unsafe_allow_html=True)
    
    with st.form("ticket_submission_form"):
        ticket_text = st.text_area(
            label="Ticket Text Input",
            label_visibility="collapsed",
            placeholder="Describe the customer's issue...",
            height=280
        )
        
        submit_btn = st.form_submit_button("Analyze Inbound Ticket")

with col_right:
    st.markdown("<div class='section-title'>📊 Engine Inference Analytics</div>", unsafe_allow_html=True)
    
    if submit_btn and ticket_text.strip():
        # ML Engine Execution without changing backend logic rules
        with st.spinner("Processing NLP Tokenization & Predictive Matrix..."):
            result = route_ticket(ticket_text)
            
        # Parse data safely from ML response
        category = result.get("category", "Unclassified")
        priority = result.get("priority", "Medium")
        assigned_team = result.get("assigned_team", "General Support")
        risk_score = float(result.get("risk_score", 0.0))
        confidence = float(result.get("confidence", 0.0))
        sla = result.get("sla", "24h")
        top_predictions = result.get("top_predictions", [])
        reasons = result.get("reason", [])
        escalation = "Required" if result.get("escalate") else "None"
        
        # Color mapping configuration based on thresholds
        if risk_score < 30:
            risk_color = "#10B981"  # Green
        elif risk_score < 60:
            risk_color = "#F59E0B"  # Yellow
        elif risk_score < 85:
            risk_color = "#F97316"  # Orange
        else:
            risk_color = "#EF4444"  # Red
            
        # 1. Metric Cards Grid
        st.markdown(f"""
        <div class="metric-grid">
            <div class="metric-subcard" style="border-left: 3px solid #3B82F6;">
                <div class="metric-label">Predicted Category</div>
                <div class="metric-value" style="color: #3B82F6;">{category}</div>
            </div>
            <div class="metric-subcard" style="border-left: 3px solid #8B5CF6;">
                <div class="metric-label">Priority Level</div>
                <div class="metric-value" style="color: #8B5CF6;">{priority}</div>
            </div>
            <div class="metric-subcard">
                <div class="metric-label">Assigned Team</div>
                <div class="metric-value">{assigned_team}</div>
            </div>
            <div class="metric-subcard">
                <div class="metric-label">SLA Window</div>
                <div class="metric-value" style="color: #64748B;">{sla}</div>
            </div>
            <div class="metric-subcard">
                <div class="metric-label">Escalation Path</div>
                <div class="metric-value" style="color: {'#EF4444' if escalation == 'Required' else '#F8FAFC'};">{escalation}</div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        # 2. Key Metrics Card (Risk & Confidence)
        st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
        
        # Confidence Progress Bar
        st.markdown(f"""
        <div class="progress-wrapper">
            <div class="progress-header">
                <span style="font-weight: 500; color: #E2E8F0;">Model Confidence Score</span>
                <span style="font-weight: 600; color: #6366F1;">{confidence:.1f}%</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: {confidence}%; background: linear-gradient(90deg, #3B82F6 0%, #6366F1 100%);"></div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        # Risk Score Progress Bar
        st.markdown(f"""
        <div class="progress-wrapper" style="margin-top: 20px;">
            <div class="progress-header">
                <span style="font-weight: 500; color: #E2E8F0;">Calculated Risk Vector</span>
                <span style="font-weight: 600; color: {risk_color};">{risk_score:.1f}%</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: {risk_score}%; background: {risk_color};"></div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown("</div>", unsafe_allow_html=True)
        
        # 3. Top 3 Predictions Distribution Architecture
        if top_predictions:
            st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
            st.markdown("<div style='margin-bottom: 14px;' class='section-title'>🎯 Top Prediction Vectors</div>", unsafe_allow_html=True)
            
            for item in top_predictions:
                label = item.get("category", "Unknown")
                prob = float(item.get("probability", 0.0))
                st.markdown(f"""
                <div class="progress-wrapper">
                    <div class="progress-header" style="font-size:12px;">
                        <span style="color: #CBD5E1;">{label}</span>
                        <span style="color: #94A3B8; font-weight:500;">{prob:.1f}%</span>
                    </div>
                    <div class="progress-bar-bg" style="height: 6px;">
                        <div class="progress-bar-fill" style="width: {prob}%; background: rgba(147, 51, 234, 0.6); height: 6px;"></div>
                    </div>
                </div>
                """, unsafe_allow_html=True)
            st.markdown("</div>", unsafe_allow_html=True)
            
        # 4. Neural / Tree Reasoning Framework Breakdown
        if reasons:
            st.markdown("<div class='glass-card'>", unsafe_allow_html=True)
            st.markdown("<div class='section-title'>🧠 Automated System Reasoning</div>", unsafe_allow_html=True)
            for r in reasons:
                st.markdown(f"""
                <div class="reason-item">
                    <span class="reason-icon">✓</span>
                    <span>{r}</span>
                </div>
                """, unsafe_allow_html=True)
            st.markdown("</div>", unsafe_allow_html=True)
            
        # 5. Raw Output Expander JSON Metadata
        with st.expander("📦 View Raw Production Inference Telemetry"):
            st.json(result)
            
    else:
        # Prompt state display when no payload has been passed through the pipeline
        st.markdown("""
        <div style="background: rgba(19, 21, 28, 0.4); border: 1px dashed rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 48px; text-align: center; color: #64748B;">
            <p style="font-size: 24px; margin-bottom: 8px;">⏳</p>
            <p style="font-size: 14px; font-weight: 500; margin: 0;">Awaiting pipeline transmission execution. Complete input field and initialize processing engine.</p>
        </div>
        """, unsafe_allow_html=True)

# ==========================================
# APP FOOTER
# ==========================================
st.markdown("""
<div class="app-footer">
    Made with Streamlit + Scikit-Learn + Random Forest
</div>
""", unsafe_allow_html=True)