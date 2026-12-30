# 도란숲 무료 배포 안내 (Render)

## GitHub 업로드 전
- `.env`와 `node_modules`는 업로드하지 않습니다.
- `.gitignore`에 `.env`가 포함되어 있습니다.
- Gemini API 키는 Render 대시보드의 Environment에서 `GEMINI_API_KEY`로 등록합니다.

## Render 배포
1. 프로젝트 전체를 GitHub 저장소에 업로드합니다.
2. Render에서 New + > Blueprint를 선택하고 GitHub 저장소를 연결합니다.
3. `render.yaml` 설정을 확인하고 배포를 시작합니다.
4. Render가 `GEMINI_API_KEY` 입력을 요청하면 Google AI Studio에서 발급한 키를 입력합니다.
5. 배포 완료 후 생성된 `https://....onrender.com` 주소에서 `/api/status`가 `aiReady: true`인지 확인합니다.

## 로컬 실행
```bash
npm ci
npm run dev
```

## 주의
- 무료 Render 서비스는 유휴 상태 후 잠들 수 있으며 첫 요청에 지연이 생길 수 있습니다.
- 브라우저 localStorage에 저장된 데이터는 기기/브라우저별이며 사용자 간 공유되지 않습니다.
- `.env` 파일은 절대 GitHub에 올리지 않습니다.
