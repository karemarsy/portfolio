/** Process phase panel (Code): presentational, hidden from assistive tech with the whole stage. */

// One token per [class, text]; an empty class is plain text. Spaces are kept exactly (.code is white-space: pre).
type Tok = [string, string];
const LINES: Tok[][] = [
  [
    ["d2", "@Controller"],
    ["", "("],
    ["s", "'jobs'"],
    ["", ")"],
  ],
  [
    ["d2", "@UseGuards"],
    ["", "("],
    ["t", "AuthGuard"],
    ["", ", "],
    ["t", "RolesGuard"],
    ["", ")"],
  ],
  [
    ["k", "export class"],
    ["", " "],
    ["t", "JobsController"],
    ["", " {"],
  ],
  [
    ["", "  "],
    ["k", "constructor"],
    ["", "("],
    ["k", "private readonly"],
    ["", " jobs: "],
    ["t", "JobsService"],
    ["", ") {}"],
  ],
  [["", " "]],
  [
    ["", "  "],
    ["c", "// every query is scoped to the caller's organisation"],
  ],
  [
    ["", "  "],
    ["d2", "@Get"],
    ["", "() "],
    ["d2", "@Roles"],
    ["", "("],
    ["s", "'viewer'"],
    ["", ")"],
  ],
  [
    ["", "  list("],
    ["d2", "@Query"],
    ["", "() filters: "],
    ["t", "JobFilters"],
    ["", ", "],
    ["d2", "@CurrentUser"],
    ["", "() user: "],
    ["t", "User"],
    ["", ") {"],
  ],
  [
    ["", "    "],
    ["k", "return"],
    ["", " "],
    ["k", "this"],
    ["", ".jobs.list(user.orgId, filters);"],
  ],
  [["", "  }"]],
  [["", " "]],
  [
    ["", "  "],
    ["d2", "@Patch"],
    ["", "("],
    ["s", "':id/assign'"],
    ["", ") "],
    ["d2", "@Roles"],
    ["", "("],
    ["s", "'dispatcher'"],
    ["", ")"],
  ],
  [
    ["", "  assign("],
    ["d2", "@Param"],
    ["", "("],
    ["s", "'id'"],
    ["", ") id: "],
    ["t", "string"],
    ["", ", "],
    ["d2", "@Body"],
    ["", "() dto: "],
    ["t", "AssignJobDto"],
    ["", ") {"],
  ],
  [
    ["", "    "],
    ["k", "return"],
    ["", " "],
    ["k", "this"],
    ["", ".jobs.assign(id, dto); "],
    ["c", "// notify, audit, live update"],
  ],
  [["", "  }"]],
  [["", "}"]],
];

const TREE: [string, string][] = [
  ["d", "▾ src"],
  ["i1 d", "▾ jobs"],
  ["i2 sel", "jobs.controller.ts"],
  ["i2", "jobs.service.ts"],
  ["i2", "assign-job.dto.ts"],
  ["i1", "▸ auth"],
  ["i1", "▸ audit"],
  ["i1", "▸ notifications"],
  ["d", "▸ prisma"],
  ["d", "▸ test"],
];

export function Code() {
  return (
    <div className="pp pp-code" data-phase={3}>
      <div className="tree">
        {TREE.map(([cls, text]) => (
          <span key={text} className={cls}>
            {text}
          </span>
        ))}
      </div>
      <div className="code">
        {LINES.map((line, i) => (
          <span key={i} className="ln" data-n={i + 1}>
            {line.map(([cls, text], j) =>
              cls ? (
                <span key={j} className={cls}>
                  {text}
                </span>
              ) : (
                text
              ),
            )}
          </span>
        ))}
      </div>
      <div className="term">
        <span className="hl">$ npm run start:dev</span>
        <br />
        <span className="ok">✓</span>
        {" Nest application started on :3000"}
        <br />
        <span className="ok">GET</span>
        {"   /jobs?status=late&region=north "}
        <span className="ok">200</span>
        {" · 41 ms"}
        <br />
        <span className="ok">PATCH</span>
        {" /jobs/1042/assign             "}
        <span className="ok">200</span>
        {" · 86 ms"}
      </div>
    </div>
  );
}
