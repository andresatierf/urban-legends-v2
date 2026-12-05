/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_LimitInputs */

const en_mission_limit = /** @type {(inputs: Mission_LimitInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} completion per team`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} completions per team`);
	return /** @type {LocalizedString} */ ("mission.limit");
};

const pt_mission_limit = /** @type {(inputs: Mission_LimitInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} conclusão por equipa`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} conclusões por equipa`);
	return /** @type {LocalizedString} */ ("mission.limit");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} completion per team" |
* | "other" | "{count} completions per team" |
*
* @param {Mission_LimitInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_limit = /** @type {((inputs: Mission_LimitInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_LimitInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_limit(inputs)
	return en_mission_limit(inputs)
});
export { mission_limit as "mission.limit" }