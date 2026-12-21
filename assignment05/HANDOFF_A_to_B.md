# 5번 과제 A → B 인수인계

1. **목표:** 4번 상황판의 일별 기록에 날짜별 추이 그래프를 추가한다. `assignment04/test/trend.e2e.cjs`의 고정 검사 T01~T10을 모두 통과한다.
2. **현재 상태:** 저장소 `Jisu0917/SKT-ALEPH_HW`, 커밋 `7bb8a8d807c4807526462641f284e709b4803c27`. `assignment04/js/trend.mjs`에 날짜순 데이터 변환 함수가 있다. 그래프 UI와 연결은 아직 없다.
3. **실행 명령:** 새 폴더에서 `git clone https://github.com/Jisu0917/SKT-ALEPH_HW.git`, `cd SKT-ALEPH_HW`, `git checkout 7bb8a8d807c4807526462641f284e709b4803c27`, `npm install --no-package-lock`, `node --test assignment04/test/trend.e2e.cjs`. Node 22 이상, Playwright 1.66.1 및 브라우저가 필요하다. Windows는 기본 Edge 경로를 사용하며 다른 실행 파일은 `T05_BROWSER` 환경 변수로 지정한다. Linux에서는 `npx playwright install chromium`으로 브라우저를 설치할 수 있다. 별도 비밀값은 필요 없다.
4. **통과 검사:** 고정 검사 0/10. 원본 및 새 폴더의 완료된 실행 두 회차 모두 10개 실패. 브라우저 시작이 중단된 미완료 시도 1회는 별도 기록한다.
5. **남은 문제:** `#dailyTrend`가 존재하지 않아 화면 검사에 실패한다. 검사 실패 조건과 기대값은 `assignment04/test/trend.e2e.cjs` 참고. 각 점은 날짜·값을 담은 `data-date`와 `data-value`를 제공하고 값·날짜가 사용자에게 확인 가능해야 한다. 기존 표와 실패 상태를 유지해야 한다.
6. **다음 작업:** `assignment04/index.html`, `assignment04/js/app.js`, `assignment04/board.css`에서 추이 표시를 완성하고, 동일한 T01~T10과 기존 단위 검사를 실행한다. 데이터 표시와 좁은 화면, 같은 값의 높이, 오래된 값 유지도 확인한다.
7. **변경 금지 범위:** 고정 검사 10개의 삭제, 조건 완화, 기대값 변경 금지. 기존 일별 원장 형식과 실패 시 마지막 정상값 유지 규칙을 바꾸지 않는다. 사용자의 이전 대화는 필요하지 않다.

재현: 별도 `A_인계_재현` 디렉터리에서 위 커밋으로 체크아웃하고 설치·검사를 실행해 0/10을 재현했다. 결과 파일은 A 작업자의 제출 폴더에 있으며 B는 저장소와 이 문서만 받는다. Windows의 첫 시도는 샌드박스에서 브라우저 실행이 지연되어 중단되었고, 이후 권한이 있는 환경에서 두 번 완료했다.
