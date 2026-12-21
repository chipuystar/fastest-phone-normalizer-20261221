# Fastest Phone Normalizer

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/chipuystar/fastest-phone-normalizer-20261221/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/chipuystar/fastest-phone-normalizer-20261221/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

Entry for the [make.fun bounty "Fastest Phone Normalizer"](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984).

`main.ts` loads `fast.mjs`, a one-pass byte program: it reads the single
`/input/<id>.in` file, normalizes each messy phone number line to E.164
(or `INVALID`) following the bounty's seven steps and 46-calling-code
table — extensions dropped, `00`/`011` prefixes, trunk zeros, formatting
noise — and writes `/output/<id>.out`. No strings are built per line;
digits and answers reuse fixed buffers, so the run is mostly Node start-up.
