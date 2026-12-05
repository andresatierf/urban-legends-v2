/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ left: NonNullable<unknown>, limit: NonNullable<unknown> }} Mission_Completionsleft1Inputs */

const en_mission_completionsleft1 = /** @type {(inputs: Mission_Completionsleft1Inputs) => LocalizedString} */ (i) => {const limitPlural = registry.plural("en", i?.limit, {});
	if (limitPlural === "one") return /** @type {LocalizedString} */ (`${i?.left} of ${i?.limit} completion left`);
	if (limitPlural === "other") return /** @type {LocalizedString} */ (`${i?.left} of ${i?.limit} completions left`);
	return /** @type {LocalizedString} */ ("mission.completionsLeft");
};

const pt_mission_completionsleft1 = /** @type {(inputs: Mission_Completionsleft1Inputs) => LocalizedString} */ (i) => {const limitPlural = registry.plural("pt", i?.limit, {});
	if (limitPlural === "one") return /** @type {LocalizedString} */ (`${i?.left} de ${i?.limit} conclusão disponível`);
	if (limitPlural === "other") return /** @type {LocalizedString} */ (`${i?.left} de ${i?.limit} conclusões disponíveis`);
	return /** @type {LocalizedString} */ ("mission.completionsLeft");
};

/**
* | limitPlural | output |
* | --- | --- |
* | "one" | "{left} of {limit} completion left" |
* | "other" | "{left} of {limit} completions left" |
*
* @param {Mission_Completionsleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_completionsleft1 = /** @type {((inputs: Mission_Completionsleft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Completionsleft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_completionsleft1(inputs)
	return en_mission_completionsleft1(inputs)
});
export { mission_completionsleft1 as "mission.completionsLeft" }