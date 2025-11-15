# TODO: Fix Runtime TypeErrors in TaskList.js and StatistikPage

## Steps to Complete:
- [x] Edit `src/app/components/TaskList.js` to add error handling in the useEffect:
  - After fetching and parsing JSON, check if `data.error` exists; if so, log the error and set `tasks` to an empty array.
  - If no error, ensure `data` is an array; if not, set `tasks` to an empty array.
  - Then proceed with filtering and setting `tasks`.
- [x] Edit `src/app/statistik/page.js` to add error handling in fetchData:
  - After fetching and parsing JSON, check if `data.error` exists; if so, log the error and set `tasks` to an empty array.
  - If no error, ensure `data` is an array; if not, set `tasks` to an empty array.

## Followup Steps:
- [x] Test the app to ensure both errors are resolved and tasks load properly.
