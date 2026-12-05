import React from "react";
import "./CompareBars.scss";

// A tool's result as a real table, so the numbers are text for crawlers and
// screen readers. compare: several rows against baselines; score: one result
// out of a total. The row marked ours takes the tool's hue.
export default function CompareBars({compare, score}) {
  const rows = score
    ? [
        {
          label: score.label,
          value: score.value,
          display: `${score.value} of ${score.of}`,
          ours: true
        }
      ]
    : compare.rows;
  const max = score ? score.of : Math.max(...rows.map(r => r.value));
  return (
    <table className="compare">
      {compare && (
        <caption className="compare__caption">
          {compare.metric}
          {compare.better ? ` · ${compare.better} is better` : ""}
        </caption>
      )}
      <tbody>
        {rows.map(r => (
          <tr
            key={r.label}
            className={
              r.ours ? "compare__row compare__row--ours" : "compare__row"
            }
          >
            <th scope="row">{r.label}</th>
            <td>
              <span
                className="compare__bar"
                aria-hidden="true"
                style={{"--w": `${(r.value / max) * 100}%`}}
              />
            </td>
            <td className="compare__value">{r.display}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
