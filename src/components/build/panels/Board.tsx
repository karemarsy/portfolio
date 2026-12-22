/** Process phase panel (Board): presentational, hidden from assistive tech with the whole stage. */
export function Board() {
  return (
    <div className="pp pp-board" data-phase={0}>
      <div className="col">
        <h5>
          Research <span>3</span>
        </h5>
        <div className="card">
          “We track jobs in three spreadsheets and nobody trusts the totals.”
          <em>Operations lead</em>
        </div>
        <div className="card">
          “I find out a job is late when the client calls me.”
          <em>Dispatcher</em>
        </div>
        <div className="card">
          The Monday report takes two days to put together by hand.
          <em>Observation</em>
        </div>
      </div>
      <div className="col">
        <h5>
          User stories <span>3</span>
        </h5>
        <div className="card story">
          <span className="pri">Must</span>
          <b>As an ops manager</b>, I want a live dashboard of open jobs, so I
          see delays before clients do.
          <ul>
            <li>Updates within 5 seconds</li>
            <li>Filters by region and team</li>
          </ul>
        </div>
        <div className="card story">
          <span className="pri">Must</span>
          <b>As a dispatcher</b>, I want to assign a job in one click, so the
          field team knows at once.
        </div>
        <div className="card story">
          <span className="pri sh">Should</span>
          <b>As an admin</b>, I want every change logged, so I can trace any
          decision.
        </div>
      </div>
      <div className="col">
        <h5>Version 1</h5>
        <div className="scope">
          <div className="row3">
            <div>
              <b>3</b>
              <span>roles</span>
            </div>
            <div>
              <b>6</b>
              <span>screens</span>
            </div>
            <div>
              <b>2</b>
              <span>integrations</span>
            </div>
          </div>
          <ul className="dod">
            <li>
              <span className="ck">
                <i>✓</i>
              </span>
              Stories agreed with the client
            </li>
            <li>
              <span className="ck">
                <i>✓</i>
              </span>
              Acceptance criteria written
            </li>
            <li>
              <span className="ck">
                <i>✓</i>
              </span>
              Out of scope listed
            </li>
            <li>
              <span className="ck">
                <i>✓</i>
              </span>
              Sprint 1 planned
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
