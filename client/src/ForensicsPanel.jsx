import { ShieldCheck, Lock, Fingerprint, MapPin, Tag } from 'lucide-react';

export default function ForensicsPanel({ video }) {
  if (!video || video.status !== 'Audit Complete') return null;

  return (
    <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #00ff41', background: '#050a05' }}>
      <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '10px' }}>
         {'>>'} FORENSIC ANALYSIS REPORT
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '0.9rem' }}>
        
        {/* Feature 1 & 4: Security & Hash */}
        <div>
           <p style={{ color: '#888' }}>CRYPTOGRAPHIC HASH (SHA-256)</p>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00ff41', wordBreak: 'break-all', fontFamily: 'monospace' }}>
             <Fingerprint size={16} /> {video.integrityHash}
           </div>
        </div>

        {/* Feature 19: Geo-Fencing */}
        <div>
           <p style={{ color: '#888' }}>DATA RESIDENCY</p>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <MapPin size={16} color="yellow" /> {video.geoZone}
           </div>
        </div>

        {/* Feature 1 & 3: Encryption & Immutability */}
        <div>
           <p style={{ color: '#888' }}>STORAGE PROTOCOLS</p>
           <div style={{ display: 'flex', gap: '15px' }}>
             <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Lock size={14}/> {video.encryptionMethod}</span>
             <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#00ff41' }}><ShieldCheck size={14}/> IMMUTABLE</span>
           </div>
        </div>

        {/* Feature 5: Authenticity Score */}
        <div>
           <p style={{ color: '#888' }}>INTEGRITY CONFIDENCE</p>
           <div style={{ width: '100%', background: '#333', height: '10px', marginTop: '5px' }}>
              <div style={{ width: `${video.authenticityScore}%`, background: video.authenticityScore > 90 ? '#00ff41' : 'orange', height: '100%' }}></div>
           </div>
           <small>{video.authenticityScore}% Verified Original</small>
        </div>
      </div>

      {/* Feature 7: Smart Tagging */}
      <div style={{ marginTop: '15px' }}>
         <p style={{ color: '#888', marginBottom: '5px' }}>AI DETECTED ENTITIES</p>
         <div style={{ display: 'flex', gap: '10px' }}>
            {video.detectedTags.map((tag, i) => (
               <span key={i} style={{ background: '#003b00', padding: '2px 8px', borderRadius: '4px', border: '1px solid #00ff41', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Tag size={12}/> {tag.toUpperCase()}
               </span>
            ))}
         </div>
      </div>

    </div>
  );
}