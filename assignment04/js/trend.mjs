// 일별 표와 같은 원장 행을 그래프에 전달한다. 원본 배열은 바꾸지 않는다.
export function trendPoints(rows) {
  return [...rows].sort((a, b) => a.record_date.localeCompare(b.record_date)).map(row => ({
    date: row.record_date,
    value: row.normalized_value,
    unit: row.unit
  }));
}
