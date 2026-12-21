# ALEPH 과제 모음

1~4번 과제를 각각 `assignment01/` ~ `assignment04/`에 배치합니다. GitHub Pages의 Source를 GitHub Actions로 설정하면 `main` 변경 시 배포합니다. 4번 상황판은 Actions가 매일 두 차례 공개 CISA 자료를 수집해 `board-data` 브랜치에 보관합니다. 새 저장소에는 과거 원장이 없으므로 최초 수집부터 기록이 쌓입니다.

2번의 온라인 대전은 기존 `spear-and-shield-online.onrender.com` WebSocket 서버에 의존합니다. 서버가 중단되면 온라인 대전도 작동하지 않습니다. 싱글 플레이는 정적 페이지로 제공됩니다. 2번에서 3번으로 그림을 전달할 때 출처·연 창·일회용 값·형식을 확인합니다. 같은 GitHub Pages 호스트의 다른 경로는 브라우저 출처가 같으므로 경로만으로 신뢰 경계를 분리하지 못합니다.

로컬 검사: `node --test assignment03/test/*.test.mjs assignment04/test/*.test.mjs`.
로컬 조립: `node scripts/build.mjs _site`; `_site`를 정적 서버로 열어 확인합니다. Python 또는 다른 정적 서버가 필요합니다.
