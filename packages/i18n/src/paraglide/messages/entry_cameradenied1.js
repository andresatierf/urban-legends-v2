/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Cameradenied1Inputs */

const en_entry_cameradenied1 = /** @type {(inputs: Entry_Cameradenied1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Allow camera access in Settings to take a photo.`)
};

const pt_entry_cameradenied1 = /** @type {(inputs: Entry_Cameradenied1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Permite o acesso à câmara nas Definições para tirar uma foto.`)
};

/**
* | output |
* | --- |
* | "Allow camera access in Settings to take a photo." |
*
* @param {Entry_Cameradenied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_cameradenied1 = /** @type {((inputs?: Entry_Cameradenied1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Cameradenied1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_cameradenied1(inputs)
	return en_entry_cameradenied1(inputs)
});
export { entry_cameradenied1 as "entry.cameraDenied" }