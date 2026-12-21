export default function Splash({ leaving = false }) {
  return (
    <div className={"splash" + (leaving ? " leaving" : "")} role="status">
      <img
        className="splash-logo"
        src="/emblem.png"
        alt=""
        width="96"
        height="96"
      />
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
