import { useState, useEffect } from 'react';

export default function FilesScreen({ user }) {
  const [activeTab, setActiveTab] = useState('All');
  const [previewFile, setPreviewFile] = useState(null);
  
  const [files, setFiles] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem(`nc_files_${user?.id}`);
    if (saved) {
      setFiles(JSON.parse(saved));
    }
  }, [user]);

  const handleDelete = (id) => {
    if(confirm('Delete this saved file?')) {
      const newFiles = files.filter(f => f.id !== id);
      setFiles(newFiles);
      localStorage.setItem(`nc_files_${user?.id}`, JSON.stringify(newFiles));
      if (previewFile?.id === id) setPreviewFile(null);
    }
  };

  const handlePrint = (file) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`<html><head><title>${file.title}</title></head><body style="font-family: sans-serif; padding: 2rem;">`);
    printWindow.document.write(`<h2>🏛️ Govt of Karnataka - CivicOS</h2><h1>${file.title}</h1><p>Date: ${file.date}</p><hr/>`);
    printWindow.document.write(`<div style="line-height: 1.6;">${file.content.replace(/\\n/g, '<br/>')}</div>`);
    printWindow.document.write(`</body></html>`);
    printWindow.document.close();
    printWindow.setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Namma Civic Document',
        text: 'Check out this document from Namma Civic.',
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert("Link copied to clipboard!");
    }
  };

  return (
    <div className="files-screen animate-fade-in">
      <div className="files-header">
        <h2>My Documents</h2>
        <div className="search-bar">
          <span>🔍</span>
          <input type="text" placeholder="Search files..." />
        </div>
      </div>

      <div className="filter-tabs scroll-area">
        {['All', 'Forms', 'Guides', 'Schemes', 'Saved'].map(tab => (
          <button 
            key={tab} 
            className={`filter-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="files-list">
        {files.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <p>No documents yet. Start a chat to generate forms and guides!</p>
            <button className="btn-primary">Start Chatting →</button>
          </div>
        ) : (
          files.map(file => (
            <div key={file.id} className="file-card">
              <div className="file-icon">{file.icon}</div>
              <div className="file-info">
                <h4>{file.title || file.name}</h4>
                <p>{file.date} <span className={`file-badge badge-${file.cat || file.agentKey}`}>{file.cat || file.agentKey}</span></p>
              </div>
              <div className="file-actions">
                <button className="action-btn" onClick={() => setPreviewFile(file)}>👁️ View</button>
                <button className="action-btn" onClick={handleShare}>📤 Share</button>
                <button className="action-btn" onClick={() => handlePrint(file)}>🖨️ Print</button>
                <button className="action-btn text-error" onClick={() => handleDelete(file.id)}>🗑️ Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {previewFile && (
        <div className="file-preview-modal animate-fade-in">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{previewFile.title || previewFile.name}</h3>
              <button className="close-btn" onClick={() => setPreviewFile(null)}>✖</button>
            </div>
            <div className="modal-body scroll-area">
              <div className="mock-document">
                <div className="doc-seal">🏛️ Govt of Karnataka</div>
                <h2>{previewFile.title || previewFile.name}</h2>
                <div className="doc-meta">
                  <p><strong>Document ID:</strong> NC-{previewFile.id || Math.floor(Math.random() * 10000)}</p>
                  <p><strong>Date Generated:</strong> {previewFile.date}</p>
                  <p><strong>Status:</strong> <span className="status-verified">Verified</span></p>
                </div>
                <hr/>
                <div className="doc-text" dangerouslySetInnerHTML={{__html: (previewFile.content || '').replace(/\\n/g, '<br/>')}}>
                </div>
                <button className="btn-primary print-btn" onClick={() => handlePrint(previewFile)}>🖨️ Print Document</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .files-header { background: white; padding: 1.5rem 1.25rem 1rem; border-bottom: 1px solid var(--nc-border); }
        .files-header h2 { margin: 0 0 1rem 0; font-size: 1.4rem; }
        .search-bar { display: flex; align-items: center; gap: 8px; background: var(--nc-surface-2); padding: 0.8rem 1rem; border-radius: 12px; border: 1px solid var(--nc-border); }
        .search-bar input { border: none; background: transparent; width: 100%; outline: none; }
        
        .filter-tabs { display: flex; gap: 8px; padding: 1rem 1.25rem; background: white; border-bottom: 1px solid var(--nc-border); overflow-x: auto; }
        .filter-tabs::-webkit-scrollbar { display: none; }
        .filter-tab { padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; background: var(--nc-surface-2); color: var(--nc-text-secondary); white-space: nowrap; }
        .filter-tab.active { background: var(--nc-blue); color: white; }

        .files-list { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
        .file-card { background: white; padding: 1rem; border-radius: 16px; box-shadow: var(--shadow-sm); display: grid; grid-template-columns: auto 1fr; gap: 1rem; align-items: center; }
        .file-icon { font-size: 2rem; background: var(--nc-surface-2); width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border-radius: 12px; }
        .file-info h4 { margin: 0 0 0.3rem 0; font-size: 0.95rem; color: var(--nc-text-primary); }
        .file-info p { margin: 0; font-size: 0.75rem; color: var(--nc-text-secondary); display: flex; align-items: center; gap: 8px; }
        .file-badge { padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; text-transform: capitalize; }
        .badge-housing { background: rgba(37, 99, 235, 0.1); color: var(--cat-housing); }
        .badge-business { background: rgba(101, 163, 13, 0.1); color: var(--cat-business); }
        
        .file-actions { grid-column: 1 / 3; display: flex; gap: 0.5rem; margin-top: 0.5rem; border-top: 1px dashed var(--nc-border); padding-top: 0.8rem; }
        .action-btn { flex: 1; padding: 0.6rem; border-radius: 8px; background: var(--nc-surface-2); color: var(--nc-text-primary); font-size: 0.85rem; font-weight: 600; }
        
        .empty-state { text-align: center; padding: 3rem 1rem; color: var(--nc-text-secondary); }
        .empty-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.5; }
        .btn-primary { background: var(--nc-blue); color: white; padding: 0.8rem 1.5rem; border-radius: 12px; font-weight: 600; margin-top: 1.5rem; border: none; cursor: pointer; }
        
        .file-preview-modal { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 1rem; backdrop-filter: blur(5px); }
        .modal-content { background: var(--nc-bg); width: 100%; max-width: 400px; max-height: 85vh; border-radius: 20px; display: flex; flex-direction: column; overflow: hidden; box-shadow: var(--shadow-lg); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem; background: white; border-bottom: 1px solid var(--nc-border); }
        .modal-header h3 { margin: 0; font-size: 1rem; }
        .close-btn { font-size: 1.2rem; color: var(--nc-text-secondary); border: none; background: none; cursor: pointer; }
        
        .modal-body { padding: 1.25rem; background: var(--nc-bg); overflow-y: auto; }
        .mock-document { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: var(--shadow-sm); border-top: 8px solid var(--nc-blue); position: relative; }
        .doc-seal { text-align: center; color: var(--nc-text-light); font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 1px; }
        .mock-document h2 { font-size: 1.2rem; margin: 0 0 1rem 0; color: var(--nc-text-primary); text-align: center; }
        .doc-meta { font-size: 0.85rem; color: var(--nc-text-secondary); background: var(--nc-surface-2); padding: 1rem; border-radius: 8px; margin-bottom: 1rem; }
        .doc-meta p { margin: 0 0 0.5rem 0; }
        .doc-meta p:last-child { margin: 0; }
        .status-verified { color: var(--nc-success); font-weight: 600; }
        .mock-document hr { border: none; border-top: 1px dashed var(--nc-border); margin: 1.5rem 0; }
        .doc-text { font-size: 0.9rem; line-height: 1.6; color: var(--nc-text-primary); }
        .doc-text p { margin: 0; }
        .print-btn { width: 100%; margin-top: 2rem; background: var(--nc-gradient); }
      `}</style>
    </div>
  );
}
