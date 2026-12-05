/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ left: NonNullable<unknown>, limit: NonNullable<unknown> }} Missions_Completionsleft1Inputs */

const en_missions_completionsleft1 = /** @type {(inputs: Missions_Completionsleft1Inputs) => LocalizedString} */ (i) => {const limitPlural = registry.plural("en", i?.limit, {});
	if (limitPlural === "one") return /** @type {LocalizedString} */ (`${i?.left} of ${i?.limit} completion left`);
	if (limitPlural === "other") return /** @type {LocalizedString} */ (`${i?.left} of ${i?.limit} completions left`);
	return /** @type {LocalizedString} */ ("missions.completionsLeft");
};

const pt_missions_completionsleft1 = /** @type {(inputs: Missions_Completionsleft1Inputs) => LocalizedString} */ (i) => {const limitPlural = registry.plural("pt", i?.limit, {});
	if (limitPlural === "one") return /** @type {LocalizedString} */ (`${i?.left} de ${i?.limit} conclusão disponível`);
	if (limitPlural === "other") return /** @type {LocalizedString} */ (`${i?.left} de ${i?.limit} conclusões disponíveis`);
	return /** @type {LocalizedString} */ ("missions.completionsLeft");
};

/**
* | limitPlural | output |
* | --- | --- |
* | "one" | "{left} of {limit} completion left" |
* | "other" | "{left} of {limit} completions left" |
*
* @param {Missions_Completionsleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_completionsleft1 = /** @type {((inputs: Missions_Completionsleft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Completionsleft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_completionsleft1(inputs)
	return en_missions_completionsleft1(inputs)
});
export { missions_completionsleft1 as "missions.completionsLeft" }