/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ points: NonNullable<unknown>, completed: NonNullable<unknown> }} Mission_MetaInputs */

const en_mission_meta = /** @type {(inputs: Mission_MetaInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.points} · ${i?.completed}`)
};

const pt_mission_meta = /** @type {(inputs: Mission_MetaInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.points} · ${i?.completed}`)
};

/**
* | output |
* | --- |
* | "{points} · {completed}" |
*
* @param {Mission_MetaInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_meta = /** @type {((inputs: Mission_MetaInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_MetaInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_meta(inputs)
	return en_mission_meta(inputs)
});
export { mission_meta as "mission.meta" }