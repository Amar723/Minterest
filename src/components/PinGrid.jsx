import "./PinGrid.css";

const PALETTE = ["#E1F5EE","#EEEDFE","#FAEEDA","#FAECE7","#EAF3DE","#E6F1FB","#FEE2E2","#FEF3C7"];

function colorForId(id) {
  const hash = String(id).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return PALETTE[hash % PALETTE.length];
}

function initials(title) {
  return title.split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
}

export default function PinGrid({ pins }) {
  return (
    <div className="pin-grid">
      {pins.map((pin, i) => (
        <div className="pin-card" key={pin.id}>
          {pin.img ? (
            <img className="pin-img" src={pin.img} alt={pin.title} loading="lazy" />
          ) : (
            <div className="pin-placeholder" style={{ background: colorForId(pin.id) }}>
              {initials(pin.title)}
            </div>
          )}
          <div className="pin-body">
            <div className="pin-index">{i + 1}</div>
            <div className="pin-title">{pin.title}</div>
            {pin.desc && <div className="pin-desc">{pin.desc}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
