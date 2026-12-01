# 보컬로이드 아카이브 (VOCALOID Figure Store)

보컬로이드(하츠네 미쿠, 카가미네 린·렌, 메구리네 루카, KAITO, MEIKO) 전문 피규어 스토어 웹 애플리케이션입니다.  
사진 업로드 슬롯, 장바구니/주문, 오프라인 매장 정보 인라인 편집, 테마·포인트 컬러 커스터마이저를 모두 브라우저에서 바로 사용할 수 있는 정적 SPA로 구성되어 있습니다.

## GitHub Pages 배포 방법

이 프로젝트에는 `.github/workflows/deploy.yml` 자동 배포 워크플로우와 상대 경로(`base: './'`) 설정이 이미 포함되어 있습니다.

1. **GitHub 저장소에 코드 업로드**
   ```bash
   git init
   git add .
   git commit -m "Deploy VOCALOID Figure Store to GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/<사용자명>/<저장소명>.git
   git push -u origin main
   ```

2. **GitHub Pages 활성화**
   - GitHub 저장소 페이지에서 **Settings** → **Pages**로 이동합니다.
   - **Build and deployment** 아래의 **Source**를 **`GitHub Actions`**로 선택합니다.

3. **자동 배포 확인**
   - `main` (또는 `master`) 브랜치에 푸시하면 **Actions** 탭의 `Deploy to GitHub Pages` 워크플로우가 자동으로 타입 체크(`npm run lint`)와 빌드(`npm run build`)를 실행하고 배포합니다.
   - 배포가 완료되면 `https://<사용자명>.github.io/<저장소명>/` 주소에서 바로 확인할 수 있습니다.

## 로컬 실행

```bash
npm install
npm run dev
```
