/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_WindowInputs */

const en_missions_window = /** @type {(inputs: Missions_WindowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Window`)
};

const pt_missions_window = /** @type {(inputs: Missions_WindowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Janela`)
};

/**
* | output |
* | --- |
* | "Window" |
*
* @param {Missions_WindowInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_window = /** @type {((inputs?: Missions_WindowInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_WindowInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_window(inputs)
	return en_missions_window(inputs)
});
export { missions_window as "missions.window" }