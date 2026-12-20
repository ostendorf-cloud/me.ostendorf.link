// SPDX-License-Identifier: Apache-2.0

// The root address has no content. This script sends the visitor to a language: the language of the
// browser, then German. Without a script the page refreshes to the German start page and shows a
// link for each language. Keep the codes in step with shared/settings.ts.
;(function () {
  try {
    var languages = ['de', 'en']
    var target = languages[0]
    var preferred =
      navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]
    for (var i = 0; i < preferred.length; i++) {
      var tag = String(preferred[i]).toLowerCase().slice(0, 2)
      if (languages.indexOf(tag) !== -1) {
        target = tag
        break
      }
    }
    window.location.replace('/' + target + '/vtech/' + window.location.search + window.location.hash)
  } catch (error) {
    // The links on the page still work.
  }
})()
