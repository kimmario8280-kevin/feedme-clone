# 저장한 글 리뷰 지적 (nit)

- `features/saved-articles/actions.ts`: 이미 지워진 글을 다시 삭제해도 `deleted`로 응답한다. 필요하면 `.select()`로 삭제 행 수를 확인한다.
- `lib/supabase/proxy.ts`: `/saved` 접두사 검사가 `/saved-x`도 잡는다. `pathname === '/saved' || startsWith('/saved/')`로 좁힌다.
