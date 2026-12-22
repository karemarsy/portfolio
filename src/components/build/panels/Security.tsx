/** Process phase panel (Security): presentational, hidden from assistive tech with the whole stage. */
export function Security() {
  return (
    <div className="pp pp-sec" data-phase={4}>
      <div className="matrix">
        <h5>Who can do what</h5>
        <table>
          <tbody>
            <tr>
              <th>Role</th>
              <th>View dashboard</th>
              <th>Assign jobs</th>
              <th>Export reports</th>
              <th>Manage users</th>
            </tr>
            <tr>
              <td>Viewer</td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
            </tr>
            <tr>
              <td>Dispatcher</td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
            </tr>
            <tr>
              <td>Manager</td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="n">–</i>
              </td>
            </tr>
            <tr>
              <td>Admin</td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
              <td>
                <i className="y">✓</i>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="sec-cards">
        <div className="scard">
          <h6>Sign-in</h6>
          <p>
            Single sign-on for every team, short sessions and two-step login for
            admins.
          </p>
          <div className="chips">
            <span>Keycloak</span>
            <span>MFA</span>
            <span>15-min sessions</span>
          </div>
        </div>
        <div className="scard">
          <h6>Data protection</h6>
          <p>
            Emails and phone numbers are encrypted before they reach the
            database; the keys live outside it.
          </p>
          <div className="chips">
            <span>AES-256</span>
            <span>Key vault</span>
            <span>Hash search</span>
          </div>
        </div>
      </div>
      <div className="audit">
        <span className="lk">audit</span> 09:41:02 dispatcher.k job.assign
        JB-1042 → north team
        <br />
        <span className="lk">audit</span> 09:41:37 manager.m report.export week
        51 · csv
        <br />
        <span className="lk">audit</span> 09:42:10 admin.r user.role viewer →
        dispatcher
      </div>
    </div>
  );
}
