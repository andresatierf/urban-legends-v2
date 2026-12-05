/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Missions_Teamscompleted1Inputs */

const en_missions_teamscompleted1 = /** @type {(inputs: Missions_Teamscompleted1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} team completed it`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} teams completed it`);
	return /** @type {LocalizedString} */ ("missions.teamsCompleted");
};

const pt_missions_teamscompleted1 = /** @type {(inputs: Missions_Teamscompleted1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} equipa concluiu-a`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} equipas concluíram-na`);
	return /** @type {LocalizedString} */ ("missions.teamsCompleted");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} team completed it" |
* | "other" | "{count} teams completed it" |
*
* @param {Missions_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_teamscompleted1 = /** @type {((inputs: Missions_Teamscompleted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Teamscompleted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_teamscompleted1(inputs)
	return en_missions_teamscompleted1(inputs)
});
export { missions_teamscompleted1 as "missions.teamsCompleted" }