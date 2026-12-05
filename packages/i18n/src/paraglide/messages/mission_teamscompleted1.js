/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Mission_Teamscompleted1Inputs */

const en_mission_teamscompleted1 = /** @type {(inputs: Mission_Teamscompleted1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} team completed it`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} teams completed it`);
	return /** @type {LocalizedString} */ ("mission.teamsCompleted");
};

const pt_mission_teamscompleted1 = /** @type {(inputs: Mission_Teamscompleted1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} equipa concluiu-a`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} equipas concluíram-na`);
	return /** @type {LocalizedString} */ ("mission.teamsCompleted");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} team completed it" |
* | "other" | "{count} teams completed it" |
*
* @param {Mission_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_teamscompleted1 = /** @type {((inputs: Mission_Teamscompleted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Teamscompleted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_teamscompleted1(inputs)
	return en_mission_teamscompleted1(inputs)
});
export { mission_teamscompleted1 as "mission.teamsCompleted" }