My website is slow. Work through this list in order.

RULES
- Look at my code first. Skip anything that does not apply or is already done, and tell me why.
- Ask me before you delete a package, change the database, or add a paid service.
- Do one group at a time. After each group, check that the site still works.

MEASURE
1. Run Lighthouse on a production build, mobile, three times. Write down the middle score.

IMAGES
2. Resize every image to the size it is shown at.
3. Convert images to WebP and keep a fallback if my users need one.
4. Lazy load images below the first screen. Never lazy load the main image at the top.
5. Set width and height on every image so the page does not jump.

DELIVERY
6. Serve static files from a CDN.
7. Turn on Brotli compression for text files, with gzip as the fallback.
8. Set long cache headers on files with a hash in their name.

CODE
9. Split the JavaScript so each page loads only what it needs.
10. List the packages nobody uses, then remove them once I agree.
11. Keep only the fonts and weights the design uses.
12. Load chat widgets and other third-party scripts after the page is ready.

DATABASE
13. Add indexes for the columns I filter, sort and join on.
14. Find N+1 queries and replace each one with a single query.
15. Select only the fields the page shows.
16. Paginate long lists, 20 rows at a time.
17. Reuse database connections with a pool.
18. Cache slow results. Never share one user's private data with another, and tell me when each cache expires.

FEEL
19. Make the search box wait about 300 ms after typing stops.
20. Show a skeleton of the page while data loads.

PROVE IT
21. Run Lighthouse again the same way: production build, mobile, three times, middle score.
22. Show me both scores side by side, what you changed, what you skipped, and what is still slow.