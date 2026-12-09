The feed skipped eligible `0-2` and `1-3` year roles by reading the largest number; city aliases and duplicate keys were case-sensitive.
Changed `min_years`, city normalization, and case-insensitive company/title/city dedupe; existing tests remain untouched.
Built a mobile-first static fresher feed with role search, city filter, newest-first sorting, 10-role pagination, and clear empty states.
The page reads the supplied fictional `data/jobs.json`; no backend or real job links were added.
Nothing was thrown away; this repo had no existing frontend to replace.
