# API-Based Employee Dashboard
Angular standalone app using the DummyJSON users API.

## Setup
1. `npm install`
2. `npm start`

## Features
Listing, name/email search (debounceTime, distinctUntilChanged, combineLatest), gender and department filters,
details modal, add (POST), edit (PUT), delete with confirmation, interceptor, loading/error/empty states.

## Note
DummyJSON simulates changes, so they are lost on refresh. Employees you add exist only in the browser,
so editing or deleting them updates the UI without an API call.

Also: intro page, four-step add/edit form with approval, card and table views, sorting.
