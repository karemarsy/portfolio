/** Process phase panel (Ship): presentational, hidden from assistive tech with the whole stage. */
export function Ship() {
  return (
    <div className="pp pp-ship" data-phase={6}>
      <div className="pipe2">
        <div className="node2">
          <i>
            1<u>✓</u>
          </i>
          <b>Commit</b>
          <em>main · 7c2e1d</em>
        </div>
        <div className="link2">
          <u></u>
        </div>
        <div className="node2">
          <i>
            2<u>✓</u>
          </i>
          <b>Build</b>
          <em>48 s</em>
        </div>
        <div className="link2">
          <u></u>
        </div>
        <div className="node2">
          <i>
            3<u>✓</u>
          </i>
          <b>Test</b>
          <em>148 passed</em>
        </div>
        <div className="link2">
          <u></u>
        </div>
        <div className="node2">
          <i>
            4<u>✓</u>
          </i>
          <b>Scan</b>
          <em>0 critical</em>
        </div>
        <div className="link2">
          <u></u>
        </div>
        <div className="node2">
          <i>
            5<u>✓</u>
          </i>
          <b>Package</b>
          <em>Docker image</em>
        </div>
        <div className="link2">
          <u></u>
        </div>
        <div className="node2">
          <i>
            6<u>✓</u>
          </i>
          <b>Deploy</b>
          <em>AWS · eu-west</em>
        </div>
      </div>
      <div className="ship-row">
        <div className="logs">
          <span className="ok">✓</span> migrations applied (4 tables)
          <br />
          <span className="ok">✓</span> image platform-api:1.0.0 pushed
          <br />
          <span className="ok">✓</span> rolling update 2/2 healthy
          <br />
          <span className="ok">✓</span> smoke tests passed on production
        </div>
        <div className="rel">
          <h6>Release 1.0.0</h6>Three stories done, shown to the client and
          signed off.
          <ul>
            <li>Live jobs dashboard</li>
            <li>One-click assignment</li>
            <li>Full audit trail</li>
          </ul>
        </div>
      </div>
      <div className="live">
        <i></i>Version 1.0.0 is <b>live in production</b>
        <span>deployed in 6 min · zero downtime</span>
      </div>
    </div>
  );
}
