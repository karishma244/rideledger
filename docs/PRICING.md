# Pricing logic and domain assumptions

## Main estimator

Reference catalog values are illustrative ex-showroom replacement prices. They are explicitly not sourced live, not verified dealer quotes and not historical purchase prices. Catalog date: 2026-12-30. All monetary outputs are INR and exclude transfer taxes, financing and registration fees.

Adjustments apply sequentially to remaining value:

| Input               | Rule                                                                                     | Domain reason                                                   |
| ------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Make/model/variant  | Exact catalog reference                                                                  | Different machines/equipment carry different replacement costs  |
| Age                 | 90% retention for registration year; 80% at age 1; then multiply by 0.90 annually        | Steeper early depreciation                                      |
| Distance            | `max(age,1) * 8000` km benchmark; 2% per 10,000 km difference, capped +5%/-20%           | Approximate wear with bounded low-mileage bonus                 |
| Owners              | -5% for each additional owner, maximum -20%                                              | History uncertainty                                             |
| General condition   | Excellent +5%; good 0%; fair -10%; poor -22%                                             | Approximate reconditioning burden                               |
| Detailed inspection | Worn tyres -4%, engine repair -15%, visible body damage -4%; additive within this factor | Component-level condition replaces the generic condition factor |
| Service             | Complete +3%; partial 0%; absent -5%                                                     | Maintenance evidence                                            |
| Insurance           | Active 0%; expired -2%                                                                   | Renewal allowance, not an exact policy premium                  |
| Accident            | -15%                                                                                     | Resale-history/structural uncertainty, separately from repairs  |
| Residual floor      | 8% of reference price                                                                    | Prevent unrealistic small residuals                             |

Detailed inspection supersedes the overall condition dropdown. Thus changing that dropdown while detailed inspection is enabled does not change price. The accident factor represents history risk, not an additional itemized repair bill. The interface explains this scope.

Dealer buying price = unrounded fair value * 0.90, rounded. Listing price = unrounded fair value * 1.05, rounded. These are assumptions about dealer allowance/negotiation, not independently learned dealer spreads.

Range = +/-10%, widened to +/-15% for major accident, missing service records, or poor condition (engine repair when detailed inspection is used). This is a heuristic allowance, not a confidence interval. Rounding each running-total difference makes the displayed factor amounts reconcile exactly.

Example (reference year 2026): Classic 350 Halcyon, 2023, 24,000 km, first owner, good condition, complete records, active insurance and no accident:

`195919 * .80 * .90^2 * 1.03 = 130764.17736`

Fair value INR 130,764; dealer estimate INR 117,688; listing estimate INR 137,302.

## Validation

Age limited to 0-25, kilometres 0-500,000 and integral, owners 1-5. MMV combinations and enums are checked server-side; unknown fields and numeric strings are rejected. Exceptional mileage, major accidents and age >15 trigger warnings. Registration month, locality and legal eligibility are not inferred.

## Simulator

A separate debounced request changes condition, service or mileage without editing the original. It intentionally evaluates generic condition, excluding optional component inspection, and labels this explicitly. It is a scenario, not a claim that odometer history can be altered or that repairs guarantee the uplift.

## Trade-offs

No invented location premium, inflation uplift or current market index is added. The model excludes demand, regional restrictions, loan status, rare/collector value and electric battery health. Physical inspection and ownership/document verification remain outside the app. Reference prices and coefficients should be replaced with dated, verified data before commercial appraisal use.
