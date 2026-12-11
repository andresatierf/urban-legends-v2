/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_CompletionsInputs */

const en_mission_completions = /** @type {(inputs: Mission_CompletionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completions`)
};

const pt_mission_completions = /** @type {(inputs: Mission_CompletionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões`)
};

/**
* | output |
* | --- |
* | "Completions" |
*
* @param {Mission_CompletionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_completions = /** @type {((inputs?: Mission_CompletionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_CompletionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_completions(inputs)
	return en_mission_completions(inputs)
});
export { mission_completions as "mission.completions" }