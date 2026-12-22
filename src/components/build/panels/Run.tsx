/** Process phase panel (Run): presentational, hidden from assistive tech with the whole stage. */
export function Run() {
  return (
    <div className="pp pp-run" data-phase={7}>
      <div className="kpi2">
        <span>Active users</span>
        <b id="pUsers">0</b>
      </div>
      <div className="kpi2">
        <span>Uptime · 30 days</span>
        <b>
          99.98<small>%</small>
        </b>
      </div>
      <div className="kpi2">
        <span>Typical response</span>
        <b>
          96<small> ms</small>
        </b>
      </div>
      <div className="kpi2">
        <span>Monday report</span>
        <b style={{ color: "#1f8a5b" }}>
          5<small> min</small>
        </b>
      </div>
      <div className="traffic">
        <div className="chart2">
          Requests · last 7 days
          <svg viewBox="0 0 400 170" preserveAspectRatio="none">
            <path
              className="sl"
              pathLength="1"
              d="M0 150 C30 140 50 146 70 128 S110 120 130 104 S170 112 190 92 S230 70 250 78 S290 52 310 46 S350 30 400 18"
            />
          </svg>
        </div>
        <div className="fb">
          <div className="card">
            “Can we export the late jobs list for the weekly meeting?”
            <em>Feedback · 3 managers asked</em>
          </div>
          <div className="loop">
            <i>↺</i>New story added to the board for sprint 4
          </div>
        </div>
      </div>
    </div>
  );
}
