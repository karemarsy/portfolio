/** Process phase panel (Tests): presentational, hidden from assistive tech with the whole stage. */
export function Tests() {
  return (
    <div className="pp pp-test" data-phase={5}>
      <ul className="suites">
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          Late jobs are flagged as soon as they pass the due time<em>14 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          A dispatcher can’t see another organisation’s jobs<em>19 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          Assigning a job notifies the field team once<em>27 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          Emails and phone numbers are stored encrypted<em>15 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          Every change writes an audit entry<em>18 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          Dashboard totals match the database<em>42 ms</em>
        </li>
        <li>
          <span className="st">
            <i className="sp"></i>
            <i className="okk">✓</i>
          </span>
          End to end: sign in → assign a job → see it live<em>2.4 s</em>
        </li>
      </ul>
      <div className="cov">
        <div className="covring">
          <svg viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="46" stroke="#2a2e33" />
            <circle
              className="rv"
              cx="55"
              cy="55"
              r="46"
              stroke="#f2994a"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset="100"
            />
          </svg>
          <div>
            <b id="pCov">0%</b>
            <span>code covered by tests</span>
          </div>
        </div>
        <div className="tstat">
          <div className="g">
            <b id="pPass">0</b>
            <span>tests passing</span>
          </div>
          <div>
            <b>0</b>
            <span>failing</span>
          </div>
          <div>
            <b>500</b>
            <span>users in load test</span>
          </div>
          <div>
            <b>
              210<small style={{ fontSize: "14px" }}> ms</small>
            </b>
            <span>slowest 5% of requests</span>
          </div>
        </div>
      </div>
    </div>
  );
}
