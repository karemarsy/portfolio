import { Dashboard } from "../Dashboard";

/** Process phase panel (Design): presentational, hidden from assistive tech with the whole stage. */
export function Design() {
  return (
    <div className="pp pp-design" data-phase={1}>
      <div className="layers">
        <h5>Pages</h5>
        <span>User flows</span>
        <span>Wireframes</span>
        <span className="sel">Dashboard · v1</span>
        <span>Job detail</span>
        <span>Components</span>
        <small style={{ marginTop: "auto" }}>6 screens · 1 design system</small>
      </div>
      <div className="canvas">
        <div className="frame-w">
          <span className="lbl">Dashboard · desktop · 1440</span>
          <div className="wframe">
            <div className="wire">
              <div className="w-side"></div>
              <div className="w-main">
                <i style={{ height: "16px", width: "40%" }}></i>
                <div className="w-kpi">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
                <div className="w-row">
                  <i></i>
                  <i></i>
                </div>
              </div>
            </div>
            <div className="hifi">
              <Dashboard size="frame" />
            </div>
          </div>
        </div>
        <div className="comps">
          <h5>Components</h5>
          <div className="c-btns">
            <span className="b1">Assign job</span>
            <span className="b2">Export</span>
          </div>
          <div className="c-badges">
            <em>On time</em>
            <em className="late">Late</em>
            <em className="done">Done</em>
            <em className="new">New</em>
          </div>
          <div className="swatch">
            <i style={{ background: "#2f5d50" }}></i>
            <i style={{ background: "#f2994a" }}></i>
            <i style={{ background: "#1e2124" }}></i>
            <i style={{ background: "#d95c4a" }}></i>
          </div>
          <small>
            Type: Big Shoulders · Hanken
            <br />
            Spacing: 8-pt grid
          </small>
        </div>
        <div className="pin">
          <i>OL</i>Make late jobs stand out?{" "}
          <b style={{ color: "#46d39a" }}>✓ done</b>
        </div>
      </div>
    </div>
  );
}
