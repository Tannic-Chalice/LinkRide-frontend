import {DEFAULT_OPTIONS, SearchOptions} from '../services/rides';

// How the student likes to search. Kept while the app is open.
let options: SearchOptions = DEFAULT_OPTIONS;

export const getSearchOptions = () => options;

export const setSearchOptions = (next: SearchOptions) => {
  options = next;
};
