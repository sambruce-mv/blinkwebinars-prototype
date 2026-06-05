# Adding a New API Endpoint

Quick guide to adding endpoints to existing domains.

## Adding to an Existing Domain

1. **Define the route** in `routes/posts.routes.ts`:
   ```typescript
   export const POSTS_ROUTES = {
     BASE: 'posts',
     BY_ID: 'posts/:id',
     PUBLISH: 'posts/:id/publish',  // New route
   } as const;
   ```

2. **Add controller method** in `controllers/posts.controller.ts`:
   ```typescript
   @Patch(POSTS_ROUTES.PUBLISH)
   @UseGuards(AuthGuard)
   async publish(@Param('id') id: string) {
     return this.postsService.publish(id);
   }
   ```

3. **Add service method** in `services/posts.service.ts`:
   ```typescript
   async publish(id: string) {
     return this.postsRepository.update(id, { status: 'PUBLISHED' });
   }
   ```

4. **Add test** in `__tests__/posts.controller.spec.ts`:
   ```typescript
   describe('publish', () => {
     it('should publish a post', async () => {
       // test implementation
     });
   });
   ```
