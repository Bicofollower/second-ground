# Second Ground | Wajima hazard and uncertainty audit

**After the Headlines: The Long-Term Vulnerability of Temporary Housing** · [Read the seven-page brief](https://bicofollower.github.io/second-ground/brief.html) · [PDF](second-ground.pdf) · [Reproduce the findings](https://bicofollower.github.io/second-ground/#research)

The Research tab opens six preset views of the frozen inventory (SHA-256 prefix `4b41b261cba9`). The brief uses fixed snapshot counts for offline charts. To regenerate the PDF, serve `brief.html`, print from Chromium at A4 and 100% scale with background graphics enabled, no browser headers or footers, and check all seven pages. If updating the inventory, review all published numbers and presets before regenerating. The PDF is distinct from the current-selection Report.

## License

The original Second Ground software, including its analysis and investigation-prioritization algorithms, tests and associated software documentation, is released under the [MIT License](LICENSE). Keep the copyright and permission notices when redistributing copies or substantial portions of the software.

This grant does not relicense the research brief, datasets, map imagery, fonts or third-party code. Leaflet and the bundled font retain their own terms in [leaflet-LICENSE.txt](leaflet-LICENSE.txt) and [sites-OFL.txt](sites-OFL.txt). The a-masumura housing inventory is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Government records, hazard layers and terrain retain their respective source terms. See the attribution and provenance notes below before reusing data or assets.

## Research disclosure

**Contributions.** Bicofollower, the solo entrant, selected the problem, directed the study and design, investigated W-44 with a separate AI assistant, tested the interface and personally ran and interpreted experiments 1–3. AI agents in Arena.ai Agent Mode performed substantial source research, data acquisition, programming and computational analysis. They ran automated checks and experiments 4–8, created the figures and drafted the brief and documentation. Both source interpretation and implementation may contain errors.

**Design and scope.** This exploratory study was not preregistered. The W-44 investigation helped shape the questions. Wajima was a manageable case with documented flooding, not a representative sample. The 3 m boundary follows prior research; 0.5 and 5 m are alternative mapped band boundaries, not safety criteria. The 50 and 100 m offsets probe nearby bands, not measured coordinate errors. Five visits illustrate a budget, not a government plan. The optimizer does not model travel, access, resident welfare or response needs.

**Prior work.** [Funamoto and Matsumoto](https://doi.org/10.11361/journalcpij.61.2130) compared mapped exposure by housing type. [Hokkoku Shimbun](https://www.hokkoku.co.jp/articles/-/2231297) reported counts in broad hazard areas, not our 3 m comparison. Our targeted search was not systematic. We combine sensitivity analysis, historical evidence and review planning; we claim neither the first hazard overlay nor the first dwelling count.

**Limits.** Reproducing 884 samples from the same source checks implementation, not model accuracy. No field survey, independent peer review or institutional evaluation was conducted. These descriptive results do not establish causation, statistical significance, individual risk or site conversion status.

**Reused materials.** Leaflet (`leaflet-LICENSE.txt`), the bundled font (`sites-OFL.txt`), derived terrain, public hazard layers and the attributed community inventory are third-party materials. See Research for provenance.

## Interactive workspace

**Two-minute path:** Explorer → Take the 2-minute tour → inspect W-44 → compare counting methods → omit Yamagishi No. 2 → plan five visits → open the report. These steps use the local Wajima snapshots even if external tiles fail. The tour sets the current comparison and visit controls; save experiments before starting. Reports are investigation aids, never a decision to relocate. Source details and the reuse checklist live in each fixed site's drawer.

**Visit optimization:** At equal cost per complex, resolving one unknown point reduces the width of the capacity-gap bounds by `100 × original units / total units in that housing group` percentage points, regardless of its eventual flag. Sum contributions within each complex and take the largest positive sums up to the budget. This is optimal for this additive objective only. Five visits cover 426 units at unclassified centers, potentially narrowing the gap range by 32.81 pp if every selected unknown is resolved. Other priority modes may be better for investigating historical flooding or other goals.

Analysis includes a leave-one-complex-out chart and saved experiments. Share links encode the inventory hash prefix, threshold, weighting, offset scenario, missingness assumptions and excluded IDs, not notes. Use the same site and snapshot. The link does not publish the website. Explorer GeoJSON contains the filtered inventory and original center classifications, not personal notes, custom locations or hypothetical scenarios.

Serve the static app over HTTPS or localhost. No build step. Explorer, Compare, Analysis, Review queue and Research use the local snapshots. **Report** follows the current selection or plan; use Print / Save PDF or Copy. Exports can include browser-local notes. Do not enter personal information. The Japanese option translates navigation and key controls; some explanations and reports remain in English.

Custom investigations take decimal `lat,lon` or `lat,lon,units` rows (up to 20, 10 KB file). Use public locations in Japan. Files are read locally, but live requests disclose approximate areas to GSI. Uploaded data is session-only, excluded from the published cohort and replaced by the next lookup. Flood samples use live z15 pixels with approximate compass offsets, not the frozen geodesic study data. Unavailable layers are unknown. No historical event linkage for custom sites. Avoid interpreting overlay blends as official point classifications.

The planner selects up to the chosen number of complexes, one visit each. Set the filter and priority; ties retain review order. Distances in Compare are straight-line to a selected reference, not routes or service availability. Reference coordinates: [Wajima Municipal Hospital](https://www.navitime.co.jp/poi?spot=01127-00000002534), [Anamizu General Hospital](https://mapfan.com/spots/SC3YH,J,T50). The queue's facility sort uses the farthest point within each complex from Wajima Municipal Hospital. The atlas and queue retain the 3 m study threshold; alternative thresholds and multiple exclusions are exploratory analysis only.

## Experiment record · 13 December 2026

The entrant ran Experiments 1–3 in the interface and supplied screenshots and interpretations. Experiments 4–8 were run by AI-assisted browser automation in Chromium using the saved snapshots, with external requests blocked. Checks against separate arithmetic on those same data test implementation, not the underlying flood model. All experiments below use the 3 m threshold and original dwelling capacity. Positive gaps mean a higher town-development share; pp = percentage points.

| Experiment | Procedure and result |
|---|---|
| 4 · Shift | Checked all 16 matched before/after pairs. Only 100 m south reversed the capacity gap: +13.06 to −6.68 pp (26 paired points, two crossed up and two down). At 100 m east, +28.11 pp stayed unchanged (19 pairs). These are hypothetical offsets, not estimates of actual error. |
| 5 · Missing values | Tested seven slider pairs. With 0% of unknown town-development capacity assumed at or above 3 m, raising the corresponding conventional assumption from 30% to 31% changes the gap from +0.29 to −0.08 pp. Reproduce using `100 × [(221 + 377t)/1102 − (158 + 656c)/1795]`, with t and c as fractions. This scenario includes all units, unlike the classified-only baseline. It is not an estimate of missing values. |
| 6 · Visit budgets | Checked 1, 3, 5 and 10 visits against a separate dynamic-programming calculation. The respective plans cover 100, 259, 426 and 695 units at unknown centers. Potential range narrowing: 9.07, 23.50, 32.81 and 50.60 pp. Assumes equal cost and full resolution. |
| 7 · History | The browser showed five reported Wajima complexes, two with no readable river band across their points: Inaya No. 1 and Uragami No. 1. See the dated evidence below. |
| 8 · Omissions | Checked the displayed capacity gap after each of 44 single-complex exclusions. Omitting Machino No. 2 (W-08-1/2) widened the gap to +34.49 pp; omitting Yamagishi No. 2 alone reversed its sign. Keep both in the main analysis. |

## Phase 4: how much does the comparison depend on one complex?

**Among the 30 centers with readable bands, omitting just one complex reverses the capacity comparison.** This diagnostic is not a reason to remove the complex. The threshold is mapped L2 river inundation depth ≥3 m at a representative point. Capacity means original dwellings associated with those points, not individually flooded homes or people.

| Classified subset | Town-development | Conventional | Town minus conventional |
|---|---:|---:|---:|
| Sites | 4/10 | 2/20 | +30.00 pp |
| Capacity | 221/725 | 158/1,139 | +16.61 pp |
| Sites excluding Yamagishi No. 2 | 1/7 | 2/20 | +4.29 pp |
| Capacity excluding Yamagishi No. 2 | 46/550 | 158/1,139 | **−5.51 pp** |

Yamagishi No. 2 (山岸町第2団地) is three points totaling 175 units. It was the only single-complex omission out of 44 to reverse the capacity gap. Removing the entire Yamagishi area is a different test. The 22 unknown centers (1,033 units) are never treated as below threshold in the classified analysis.

**Full inventory sensitivity:** The classified-only change from weighting is −13.39 percentage points (pp). Under extreme assignments of the missing centers, the full-inventory site gap ranges from −25.04 to +58.99 pp, the capacity gap from −25.29 to +45.46 pp and the change due to weighting from −23.39 to +9.61 pp. The sign is not established citywide. For each group, an unknown site contributes either zero or `units/groupUnits − 1/groupSites` to the weighting change. Sum negative and positive contributions separately with the known contribution, then subtract the groups at opposite extremes. This keeps each site's classification consistent across both methods. These are logical possibilities, not statistical intervals or equally likely outcomes.

**Location sensitivity:** Compare eight common offsets at each radius. Within a scenario, both arms use only points classified at both positions. Compare with that scenario's matched baseline, not the full 30. For example, shifting 100 m south changes the capacity gap from +13.06 to −6.68 pp for the same 26 points. This stress test does not imply actual displacement. Coverage varies between directions.

**Use:** `node --test analysis.test.mjs` (Node 22, no packages). In a browser over HTTPS or localhost, import `loadSites` and `analyze` from `analysis.mjs`. Pass `loadSites` the original GeoJSON ArrayBuffer and parsed sensitivity and history objects, then call `analyze` on all or filtered joined rows. Preserve original GeoJSON bytes for SHA-256 checks. Shares are fractions, gaps are pp, undefined estimates are null. `review` groups selected rows by normalized complex name, ordering historical gaps first, then unknown centers, mixed samples, absolute capacity-gap influence and selected capacity. It is a data-review queue, not danger advice. Historical reports remain whole-complex context even when only some member points are selected. `history` counts listed complexes represented in the selection. `shifts` and `withoutYamagishi` are separate stress tests.

## Phase 3.5: observed flooding is a separate evidence layer

On 21 September 2024, above-floor flooding was documented at six housing complexes across Wajima and Suzu. `history.json` links those records to **nine** representative points. Count each complex once. It is not known which specific dwelling or sampled point was inundated. A complex absent from the list is **not listed in these reports**, not confirmed unaffected.

| Complex | October reported units affected | Current sampled river L2 bands at representative points |
|---|---:|---|
| 宅田町第2団地 | 142 | W-29: 3–5 m |
| 宅田町第3団地 | 11 | W-28: 3–5 m |
| 山岸町第2団地 | 19 | W-41-1, W-41-2, W-41-3: 3–5 m |
| 浦上第1団地 | 32 | W-18, W-48: tiles unavailable |
| 稲屋町第1団地 | 1 | W-44: transparent |
| 上戸町第2団地 | 17 | SZ-32: tile unavailable; Suzu comparison only |

Source: Ishikawa Prefecture, *仮設住宅の被害状況*, [9 October report, PDF p. 10](https://www.pref.ishikawa.lg.jp/saigai/documents/higaihou_21.pdf#page=10) and [16 October, PDF p. 9](https://www.pref.ishikawa.lg.jp/saigai/documents/higaihou_23.pdf#page=9). Both sum to **222**. Use **218** as the later overall figure from the [26 December housing bulletin, p. 3](https://www.pref.ishikawa.lg.jp/kanri/documents/sumai01_1226.pdf#page=3), which reports repairs completed. The later bulletin does not allocate the difference across complexes. Keep the October figures dated; do not silently subtract four, combine vintages or present these as unrepaired homes.

**Interpretation:** Two of five affected Wajima complexes (three of six including Suzu) had no readable river-depth band at their sampled points. This is neither a model error rate nor a prediction test. The [2025 revision](https://www.pref.ishikawa.lg.jp/kasen/sinsui-m/documents/07053016.pdf) postdates the event; coordinates are not footprints; historical water sources may differ. No cause assigned. Keep Suzu out of Wajima denominators. [GSI inland-drainage publication list](https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/csv/naisui.csv) did not list Wajima when retrieved. That concerns portal availability, not the presence of local flooding.

**Review cue:** 18 of 22 unclassified Wajima points have an observable classified pixel center within 500 m at zoom 15, 13 within 100 m. W-12, W-18, W-38 and W-48 have no observed hit within the search radius. Missing tiles can hide closer pixels; a null hit is not a lower bound on distance. Bearings are clockwise from north. Distances measure proximity, not likelihood, and never change the original flags.

**W-44 cross-check:** The nearest observed z15 pixel center was about 75 m west (3–5 m band). The closest edge of a mapped mesh cell in the [Fugeshi/Ogase archive](https://www.pref.ishikawa.lg.jp/kasen/sinsui-m/documents/1700210003_maxall.zip) was also about 75 m west (mesh 563607502073128, depth attribute 2.245 m at that cell, not at W-44). Different depth labels are retained: the two methods sample different geometries and sources. The JGD2011 longitude/latitude grid was compared to WGS84 as approximately coincident, using nearest clamped rectangle coordinates and WGS84 geodesic distance; no survey precision implied. [Ishikawa open-data catalog](https://www.pref.ishikawa.lg.jp/kasen/sinsui-m/opendata.html). The terrain and flood mechanism are not established by this check.

**Reproduce:** `python history.py` downloads reports and the prefectural grid in memory, checks both historical tables, joins by city and complex name, rechecks the mapped centers, and searches the zoom-15 flood tiles for the nearest opaque legend pixel. `history.json` contains the source log and phase-2 file hash. Re-running replaces this snapshot; preserve it before refreshing. Use `python -m unittest -v` offline. No input GeoJSON, map tile, or government PDF is redistributed by this step.

## Phase 3: where should someone verify the map?

`sensitivity.json` joins to `wajima.geojson` by site ID and records the exact input hash. Run `python sensitivity.py` after Phase 2 to regenerate it from live tiles (replaces the sensitivity snapshot only). Downloads stay in memory. The script rejects changed center labels. Run `python -m unittest -v` offline against the saved pair. These checks establish internal consistency, not survey accuracy.

For each of 52 points, sample the center and eight WGS84 geodesic bearings clockwise from north, every 45 degrees, at each of 50 and 100 m. Use the same z15 maximum-scenario river flood raster throughout. The 884 samples are a spatial sensitivity experiment, not independent households, a probability distribution, or proof of actual coordinate error. `above` includes equality at 3 m. Each ring status includes the center; each ring count covers the eight offsets alone.

| Across all 17 samples | Points | Original units at those points |
|---|---:|---:|
| Mixed: known samples on both sides of 3 m | 15 | 774 |
| Incomplete: some missing, only one known side | 24 | 1,436 |
| No usable flood samples | 9 | 427 |
| Stable on all sampled points, none missing | 4 | 260 |

Seven of the 15 mixed points had complete sampling. Five of the six high-band centers had at least one lower nearby band. Of 22 unknown centers, 13 had a mapped neighbor (three crossed the threshold among neighbors); nine had none: W-01, W-02, W-12, W-15, W-18, W-23, W-38, W-48, W-49. No neighboring value replaces a center. The literature checks below remain separate. Further classification requires documented model extent and site review.

**How much could missing centers matter?** Assign every unknown below, then at/above threshold, with fixed original capacity. Conventional: 5.7–48.6% of points or 8.8–45.3% of capacity. Town-development: 23.5–64.7% or 20.1–54.3%. These are logical bounds, not confidence intervals. The ranges overlap and the difference can reverse. Even among classified centers, removing all 山岸町 points (including W-42) leaves zero flagged town-development points, while the conventional count stays 2/20. Do not infer a general difference in safety.

**Separate sediment screening:** [MLIT/GSI open layers](https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html), processed from [MLIT National Land Numerical Information, FY2025 A33, Ishikawa](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2025.html). Second Ground sampled three warning layers, matching fully opaque colors against the [viewer legend](https://disaportal.gsi.go.jp/maps/js/gsiPopups.js). At z15 three landslide centers (W-12, W-17, W-49) and five debris-flow centers (W-05, W-27, W-31, W-40, W-43) returned designated warning colors, consistent at z17. W-47 debris flow is ambiguous at z15 (alpha 193), warning-colored at z17: keep separate pending review. No opaque steep-slope warning matched. Blank pixels and absent tiles are not evidence of safety. Only nonblank z15 results were rechecked at z17. Zoom checks are not independent evidence. Do not turn these signals into evacuation or relocation advice.

## Phase 2: complete Wajima inventory

Open `wajima.geojson` directly for the frozen 13 Dec 2026 snapshot. With the dependencies below installed, `python -m unittest -v` checks the snapshot offline. `python wajima.py` fetches current tiles and **replaces the snapshot** after the inventory and pilot checks pass. Preserve any earlier release before refreshing. Inputs, retrieval times, checksums and HTTP status are embedded in `sources`. No raw PDF or tile archive is required.

The script filters out the separate rain disaster and matches 52 Wajima earthquake records to [Ishikawa's 23 Dec 2024 inventory](https://www.pref.ishikawa.lg.jp/kenju/saigai/documents/241223_okyukasetsu_jishin_1.pdf), pages 1–2. Match key: normalized complex name plus unit count, then verify the town-development annotation (unmarked rows treated as conventional here). Two name aliases are explicit in `normalize`. The 44 distinct normalized names are a grouping aid, not unique site IDs. Coordinates remain community-sourced and long-term conversions are not confirmed. Geometry is longitude, latitude in degrees; `x3857` and `y3857` retain original meters.

| Group | All points / units | Depth returned | Transparent | Tile absent (404) | Centers ≥3 m among classified |
|---|---:|---:|---:|---:|---:|
| Conventional | 35 / 1,795 | 20 / 1,139 | 10 / 426 | 5 / 230 | 2 / 20 sites; 158 / 1,139 units |
| Town-development | 17 / 1,102 | 10 / 725 | 6 / 333 | 1 / 44 | 4 / 10 sites; 221 / 725 units |

`l2` is the combined maximum-scenario flood layer at z15; `flag` is 1 for a center in the ≥3 m bands, 0 for a recognized lower band and null for unknown. `ishikawa` is prefectural layer 17 at z15, `detail` the combined layer at z17. These are technical consistency checks, not independent models. All 52 matched the prefectural layer. At z17 only W-01 and W-49 changed from transparent to 404; both remain unknown. All nine pilot results were preserved. The W-41 controls now enter the complete census once each under town-development, not as an extra group.

**Interpretation:** 30 classified centers represent 1,864 original units; 22 unresolved centers represent 1,033. These are not occupied-home counts, and a representative point is not the footprint of every dwelling. Do not infer a citywide disparity from classified-only shares. All 221 town-development units at flagged points are within the Yamagishi area. Test sensitivity to removing that area and individual complexes before generalizing.

The [paper](https://www.jstage.jst.go.jp/article/journalcpij/61/3/61_5038/_pdf) describes the 86-unit conventional comparison site as outside mapped inundation (PDF pp. 2, 5; consistent with W-01), and explicitly describes 七浦第1団地 (W-12, p. 6) as outside the flood zone **in that study**, but within a landslide warning zone. W-02 remains unresolved. Neither finding overwrites the raw raster. The [municipal map index](https://www.city.wajima.ishikawa.jp/docs/2016120200013/) lists distinct river reaches. Confirm model boundaries and vintage before interpreting a blank. The three user screenshots were visually consistent, but multiple layers were enabled. Independent isolated-layer validation is pending.

## Phase 1: fixed pilot

Question: does weighting by original dwelling counts change the share of sampled points in a mapped L2 river flood band of at least 3 m? Not a safety or relocation assessment.

**Sample fixed before flood sampling:** three lowest numeric Wajima IDs for distinct complexes per type, breaking phase ties by the first suffix. Conventional W-01, W-02, W-05; town-development W-04, W-08-1, W-12. W-41-1 to W-41-3 are supplementary grouping and published-class checks only. No substitution based on outcomes. Include only recognized, opaque color classes in the classified denominator. Missing or transparent cells are unknown. No estimate for a zero denominator.

Use Python 3.11, install `requirements.txt` in a virtual environment and run `python pilot.py` from this directory. The first run needs internet. Local downloads stay in `.cache/`. Remove or move that cache to intentionally refresh. File checksums are in `manifest.csv`. A new acquisition of mutable tiles may differ. See `samples.csv` for the center and eight geodesic offsets each at 50 and 100 m. These are sensitivity probes, not building footprints or probabilities.

## Credits

Housing points: a-masumura, [令和6年能登半島地震・奥能登豪雨 建設型応急住宅GISデータ](https://github.com/a-masumura/R06-Noto-Peninsula-EQ-temporary-housing/tree/791165862f4748e926387937b6ddc317a5ca0bc5), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered, reprojected, translated categories and joined to map samples. Coordinates are community-sourced, not certified.

Flood layer: 出典：ハザードマップポータルサイト（国土交通省各地方整備局等・都道府県）[洪水浸水想定区域（想定最大規模）](https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html), processed by Second Ground. [Terms](https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/copyright.html) · [Depth legend](https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/faq/legend.pdf). Not an official map or endorsement. [Published benchmark: Funamoto & Matsumoto, 2026](https://doi.org/10.11361/journalcpij.61.2130).
