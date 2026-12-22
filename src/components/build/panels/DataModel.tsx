/** Process phase panel (DataModel): presentational, hidden from assistive tech with the whole stage. */
export function DataModel() {
  return (
    <div className="pp pp-erd" data-phase={2}>
      <svg viewBox="0 0 1032 578" preserveAspectRatio="none">
        <path d="M272 88 C335 88 335 164 398 164" />
        <path d="M634 137 C697 137 697 114 760 114" />
        <path d="M516 260 L516 330" />
        <text x="318" y="118">
          1 — n
        </text>
        <text x="680" y="116">
          1 — n
        </text>
        <text x="526" y="300">
          1 — n
        </text>
      </svg>
      <div className="tbl" style={{ left: "36px", top: "40px" }}>
        <b>
          organisations <small>table</small>
        </b>
        <span className="pk">
          id<em>uuid · PK</em>
        </span>
        <span>
          name<em>text</em>
        </span>
        <span>
          region<em>text</em>
        </span>
        <span>
          plan<em>enum</em>
        </span>
        <span>
          created_at<em>timestamptz</em>
        </span>
      </div>
      <div className="tbl" style={{ left: "398px", top: "90px" }}>
        <b>
          jobs <small>table</small>
        </b>
        <span className="pk">
          id<em>uuid · PK</em>
        </span>
        <span>
          org_id<em>uuid · FK</em>
        </span>
        <span>
          assignee_id<em>uuid · FK</em>
        </span>
        <span>
          status<em>open | late | done</em>
        </span>
        <span>
          due_at<em>timestamptz</em>
        </span>
      </div>
      <div className="tbl" style={{ left: "760px", top: "40px" }}>
        <b>
          users <small>table</small>
        </b>
        <span className="pk">
          id<em>uuid · PK</em>
        </span>
        <span>
          org_id<em>uuid · FK</em>
        </span>
        <span>
          role<em>enum</em>
        </span>
        <span className="enc">
          email
          <em>
            text<i className="enc-b">encrypted</i>
          </em>
        </span>
        <span className="enc">
          phone
          <em>
            text<i className="enc-b">encrypted</i>
          </em>
        </span>
        <span>
          last_seen<em>timestamptz</em>
        </span>
      </div>
      <div className="tbl" style={{ left: "398px", top: "330px" }}>
        <b>
          audit_log <small>table</small>
        </b>
        <span className="pk">
          id<em>bigserial · PK</em>
        </span>
        <span>
          actor_id<em>uuid</em>
        </span>
        <span>
          action<em>text</em>
        </span>
        <span>
          before / after<em>jsonb</em>
        </span>
        <span>
          at<em>timestamptz</em>
        </span>
      </div>
      <p className="erd-note">
        PostgreSQL · Prisma · 4 tables
        <br />
        Sensitive fields encrypted, searchable by hash
      </p>
    </div>
  );
}
