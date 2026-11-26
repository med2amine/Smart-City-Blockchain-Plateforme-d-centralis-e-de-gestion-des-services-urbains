import { STATUSES, NETWORK_NAME } from "../lib/contract";
import { Badge } from "./IssueList";

const short = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const addrUrl = (a) => (NETWORK_NAME === "sepolia" ? `https://sepolia.etherscan.io/address/${a}` : null);

export default function HistoryModal({ issueId, entries, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="card-head">
          <h2>History — <span className="mono">{issueId}</span></h2>
          <button className="ghost" onClick={onClose}>Close</button>
        </div>
        <ol className="timeline">
          {entries.map((h, i) => (
            <li key={i}>
              <Badge status={h.status} />
              <span className="when">
                {i === 0 ? "Created · " : ""}{new Date(h.timestamp * 1000).toLocaleString()}
              </span>
              {i > 0 && (
                <div><small>Status change: <b>{STATUSES[entries[i - 1].status]} → {STATUSES[h.status]}</b></small></div>
              )}
              {h.assignedTo && <div><small>Team: <b>{h.assignedTo}</b></small></div>}
              <div><small>Comment: {h.note || "—"}</small></div>
              <small className="mono" title={h.changedBy}>
                By {addrUrl(h.changedBy)
                  ? <a href={addrUrl(h.changedBy)} target="_blank" rel="noreferrer">{short(h.changedBy)}</a>
                  : short(h.changedBy)}
              </small>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
