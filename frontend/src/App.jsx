import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  Stethoscope, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  History as HistoryIcon,
  Search,
  ChevronRight,
  TrendingUp,
  Info
} from "lucide-react";

function App() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://localhost:5000/history");
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch history");
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/predict", {
        message: input,
      });
      setResponse(res.data);
      fetchHistory();
      setInput("");
    } catch (err) {
      console.error("Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  const [reportLoading, setReportLoading] = useState(false);

  const handleFindSpecialist = () => {
    if (!response?.doctor) return;
    const query = encodeURIComponent(`${response.doctor} in Nashik City`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
  };

  const handleFullReport = async () => {
    if (!response) return;
    setReportLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/generate_report", response);
      const detailedReport = res.data.report;
      
      const reportWindow = window.open("", "_blank");
      
      // Dynamic QR Code for the "Emergency Passport"
      const qrData = encodeURIComponent(`Patient Symptoms: ${response.symptoms} | Recommended: ${response.doctor}`);
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrData}`;

      reportWindow.document.write(`
        <html>
          <head>
            <title>AuraHealth AI - Clinical Intelligence Report</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
              body { font-family: 'Inter', sans-serif; padding: 50px; line-height: 1.6; color: #0f172a; background: #f8fafc; }
              .container-report { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
              .header-report { display: flex; justify-content: space-between; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
              .seal { border: 2px solid #3b82f6; padding: 10px; border-radius: 50%; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; text-align: center; color: #3b82f6; font-weight: bold; font-size: 10px; transform: rotate(-15deg); }
              .section-report { margin-bottom: 30px; }
              .section-title { font-weight: 700; color: #1e40af; border-left: 4px solid #3b82f6; padding-left: 10px; margin-bottom: 15px; text-transform: uppercase; font-size: 14px; }
              .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; background: #f1f5f9; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
              .meta-item { border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; }
              .meta-label { font-size: 11px; color: #64748b; font-weight: 600; }
              .meta-val { font-size: 16px; font-weight: 700; color: #0f172a; }
              .report-text { white-space: pre-line; color: #334155; font-size: 15px; }
              .qr-section { margin-top: 40px; border-top: 1px dashed #cbd5e1; padding-top: 20px; display: flex; align-items: center; gap: 20px; }
              .qr-desc { font-size: 12px; color: #64748b; }
            </style>
          </head>
          <body>
            <div class="container-report">
              <div class="header-report">
                <div>
                  <h1 style="margin: 0; color: #1e3a8a;">AuraHealth Clinical Report</h1>
                  <p style="color: #64748b;">Powered by Advanced Medical Intelligence • Nashik Hub</p>
                </div>
                <div class="seal">AURA<br/>VALIDATED</div>
              </div>

              <div class="meta-grid">
                <div class="meta-item">
                  <div class="meta-label">ID-LOG</div>
                  <div class="meta-val">${Date.now()}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">LOCATION</div>
                  <div class="meta-val">Nashik City</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">MATCHED SPECIALIST</div>
                  <div class="meta-val">${response.doctor} (${response.confidence}%)</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">TRIAGE PRIORITY</div>
                  <div class="meta-val" style="color: ${response.severity === 'Critical' ? '#ef4444' : '#10b981'}">${response.severity}</div>
                </div>
              </div>

              <div class="section-report">
                <div class="section-title">Comprehensive Clinical Assessment</div>
                <div class="report-text">${detailedReport}</div>
              </div>

              <div class="qr-section">
                <img src="${qrUrl}" alt="QR" />
                <div class="qr-desc">
                  <strong>EMERGENCY PASSPORT™</strong><br/>
                  Paramedics/Doctors: Scan this code for immediate access to patient symptom profile and recommended clinical pathway during high-priority intakes in Nashik.
                </div>
              </div>

              <footer style="margin-top: 50px; font-size: 11px; color: #94a3b8; text-align: center;">
                This document was generated automatically by AuraHealth AI based on patient input. It is for informational and triage support only. AurCare Hub Nashik • Contact Emergency Services if condition persists.
              </footer>
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      reportWindow.document.close();
    } catch (err) {
      console.error("Report generation failed", err);
      alert("Failed to generate detailed report. Please check server connection.");
    } finally {
      setReportLoading(false);
    }
  };


  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div className="logo gradient-text">
          <Activity className="text-blue-500" />
          AuraHealth AI
        </div>
        <button 
          className="glass" 
          style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem' }}
          onClick={() => setShowHistory(!showHistory)}
        >
          <HistoryIcon size={20} />
        </button>
      </header>

      <main className="app-grid">
        {/* Left Side: Input & Results */}
        <section>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass glow-blue"
            style={{ padding: '2rem', marginBottom: '2rem' }}
          >
            <h2 style={{ marginTop: 0 }}>Smart Diagnostic Input</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Describe your symptoms in natural language. Our AI will analyze severity and match you with the right specialist.
            </p>
            <div style={{ position: 'relative' }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g., I have been feeling sharp chest pain and slight dizziness for the last two hours..."
                rows={4}
                style={{ resize: 'none', paddingRight: '3rem' }}
              />
              <button 
                onClick={handleSend}
                disabled={loading}
                style={{ 
                  position: 'absolute', 
                  bottom: '1rem', 
                  right: '1rem',
                  padding: '0.5rem 1rem' 
                }}
              >
                {loading ? "Analyzing..." : <ChevronRight size={20} />}
              </button>
            </div>
          </motion.div>

          <AnimatePresence>
            {response && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass result-card ${response.severity === 'Critical' ? 'glow-red' : 'glow-blue'}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <span className={`severity-badge severity-${response.severity}`}>
                      {response.severity} Priority
                    </span>
                    <h1 style={{ margin: '0.5rem 0 0', fontSize: '2.5rem' }}>{response.doctor}</h1>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Confidence</div>
                    <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{response.confidence}%</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div className="glass" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      <Shield size={16} />
                      <span>Safety Guidance</span>
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>{response.severity_message}</p>
                  </div>
                  <div className="glass" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      <TrendingUp size={16} />
                      <span>XAI Reasoning</span>
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>{response.reasoning}</p>
                  </div>
                </div>

                <div className="glass glow-blue" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--accent-primary)' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>
                    <Activity size={18} />
                    <span>Smart Recommendations</span>
                  </div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>
                    {response.recommendations}
                  </div>
                </div>


                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button style={{ flex: 1 }} onClick={handleFindSpecialist}>Find Nearest Specialist</button>
                  <button 
                    className="glass" 
                    style={{ flex: 1, background: 'rgba(255,255,255,0.05)' }} 
                    onClick={handleFullReport}
                    disabled={reportLoading}
                  >
                    {reportLoading ? "Generating..." : "Full Report"}
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </section>


        {/* Right Side: Smart Context / History */}
        <aside>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass"
            style={{ padding: '1.5rem', height: '100%' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <HistoryIcon size={20} className="text-purple-400" />
              <h3 style={{ margin: 0 }}>Consultation History</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {history.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
                  No recent consultations found.
                </div>
              ) : (
                history.map((item, index) => (
                  <div 
                    key={index} 
                    className="glass" 
                    style={{ 
                      padding: '1rem', 
                      background: 'rgba(255,255,255,0.03)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600 }}>{item.doctor}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.timestamp.split(' ')[0]}</span>
                    </div>
                    <div style={{ 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap',
                      color: 'var(--text-secondary)' 
                    }}>
                      Symptoms: {item.symptoms}
                    </div>
                  </div>
                ))
              ).reverse()}
            </div>

            <div className="glass shadow-xl" style={{ marginTop: '2rem', padding: '1.5rem', background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Info size={16} />
                <span style={{ fontWeight: 600 }}>Pro Tip</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Detailed descriptions help our AI provide better specialist matching and severity analysis.
              </p>
            </div>
          </motion.div>
        </aside>
      </main>
      
      <footer style={{ marginTop: 'auto', padding: '2rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
        © 2026 AuraHealth AI • Advanced Medical Intelligence Prototype
      </footer>
    </div>
  );
}

export default App;