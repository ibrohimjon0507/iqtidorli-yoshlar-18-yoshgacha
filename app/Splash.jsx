export default function Splash({ leaving = false }) {
  return (
    <div className={"splash" + (leaving ? " leaving" : "")} role="status">
      <div className="splash-logo" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <strong>
        Iqtidorga <span>imkoniyat</span>
      </strong>
      <div className="splash-bar" aria-hidden="true">
        <i />
      </div>
      <small>Yuklanmoqda…</small>
    </div>
  );
}
