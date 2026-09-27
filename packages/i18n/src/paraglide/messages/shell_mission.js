/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_MissionInputs */

const en_shell_mission = /** @type {(inputs: Shell_MissionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission`)
};

const pt_shell_mission = /** @type {(inputs: Shell_MissionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão`)
};

/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Shell_MissionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_mission = /** @type {((inputs?: Shell_MissionInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_MissionInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_mission(inputs)
	return en_shell_mission(inputs)
});
export { shell_mission as "shell.mission" }