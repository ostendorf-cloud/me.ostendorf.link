<!-- Content, all rights reserved. See NOTICE. -->
<script setup lang="ts">
// What only this site handles: the contact file, WhatsApp and the links to other providers. The
// German text is the binding one.
defineProps<{ locale: string }>()
</script>

<template>
  <div v-if="locale.startsWith('de')" lang="de-DE" class="flex flex-col gap-8">
    <section id="contact-file" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Download der Kontaktdatei</h2>
      <p>
        Die Schaltfläche zum Speichern des Kontakts lädt eine Datei (vCard) mit unserem Namen, unserer
        Telefonnummer, unserer E-Mail-Adresse und unserer Website. Dabei werden keine Daten von Ihnen
        abgefragt.
      </p>
    </section>
    <section id="contact-by-whatsapp" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Anfrage per WhatsApp</h2>
      <p>
        Wenn Sie uns über WhatsApp schreiben, wird Ihre
        Anfrage inklusive aller daraus hervorgehenden personenbezogenen Daten (Name, Telefonnummer, Anfrage)
        zum Zwecke der Bearbeitung Ihres Anliegens bei uns gespeichert und verarbeitet. Diese Daten geben
        wir nicht ohne Ihre Einwilligung weiter. Eine Nachricht über WhatsApp wird dabei über die Server von
        WhatsApp übermittelt (siehe „Links zu anderen Anbietern“).
      </p>
      <p>
        Die Verarbeitung dieser Daten erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre
        Anfrage mit der Erfüllung eines Vertrags zusammenhängt oder zur Durchführung vorvertraglicher
        Maßnahmen erforderlich ist. In allen übrigen Fällen beruht die Verarbeitung auf unserem berechtigten
        Interesse an der effektiven Bearbeitung der an uns gerichteten Anfragen (Art. 6 Abs. 1 lit. f DSGVO)
        oder auf Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) sofern diese abgefragt wurde; die
        Einwilligung ist jederzeit widerrufbar.
      </p>
      <p>
        Die von Ihnen an uns per Kontaktanfragen übersandten Daten verbleiben bei uns, bis Sie uns zur
        Löschung auffordern, Ihre Einwilligung zur Speicherung widerrufen oder der Zweck für die
        Datenspeicherung entfällt (z. B. nach abgeschlossener Bearbeitung Ihres Anliegens). Zwingende
        gesetzliche Bestimmungen – insbesondere gesetzliche Aufbewahrungsfristen – bleiben unberührt.
      </p>
    </section>
    <section id="links" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Links zu anderen Anbietern</h2>
      <p>
        Auf dieser Website verlinken wir auf unsere Profile bei Instagram, Facebook, LinkedIn und GitHub,
        auf WhatsApp sowie auf unsere eigenen Websites ostendorf.tech und ostendorf.dev. Anbieter von
        Instagram und Facebook ist die Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5,
        Irland, Anbieter von WhatsApp ist die WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5,
        Irland.
      </p>
      <p>
        Es handelt sich um einfache Links. Plugins, „Like“-Buttons oder andere Elemente dieser Dienste sind
        auf unserer Website nicht eingebunden, sodass beim Besuch unserer Website keine Daten an diese
        Anbieter übermittelt werden. Erst wenn Sie einen Link anklicken, werden Sie auf die Seite des
        jeweiligen Anbieters weitergeleitet; ab dann gelten dessen Datenschutzbestimmungen. Für Instagram,
        Facebook und WhatsApp finden Sie sie hier:
        <a
          class="text-primary underline underline-offset-4"
          href="https://privacycenter.instagram.com/policy/"
          target="_blank"
          rel="noopener noreferrer"
          >Instagram</a
        >,
        <a
          class="text-primary underline underline-offset-4"
          href="https://www.facebook.com/privacy/policy/"
          target="_blank"
          rel="noopener noreferrer"
          >Facebook</a
        >
        und
        <a
          class="text-primary underline underline-offset-4"
          href="https://www.whatsapp.com/legal/privacy-policy-eea"
          target="_blank"
          rel="noopener noreferrer"
          >WhatsApp</a
        >.
      </p>
      <p>
        Die Links zur Telefonnummer und zur E-Mail-Adresse öffnen die Telefon- bzw. Mailanwendung Ihres
        Geräts. Dabei werden von dieser Website keine Daten übermittelt.
      </p>
    </section>
  </div>
  <div v-else lang="en-US" class="flex flex-col gap-8">
    <section id="contact-file" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Download of the contact file</h2>
      <p>
        The button to save the contact downloads a file (vCard) with our name, our phone number, our email
        address and our website. No data is requested from you in the process.
      </p>
    </section>
    <section id="contact-by-whatsapp" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Inquiry via WhatsApp</h2>
      <p>
        If you write to us via WhatsApp, your inquiry, including all
        personal data arising from it (name, phone number, inquiry), is stored and processed by us for the
        purpose of handling your matter. We do not pass on this data without your consent. A message via
        WhatsApp is transmitted via WhatsApp's servers (see "Links to other providers").
      </p>
      <p>
        Processing of this data is carried out on the basis of Art. 6(1)(b) GDPR, where your inquiry relates
        to the performance of a contract or is necessary to carry out pre-contractual measures. In all other
        cases, processing is based on our legitimate interest in the effective handling of inquiries
        addressed to us (Art. 6(1)(f) GDPR), or on your consent (Art. 6(1)(a) GDPR) where this has been
        requested; consent can be withdrawn at any time.
      </p>
      <p>
        The data you send to us in inquiries remains with us until you ask us to delete it, withdraw your
        consent to its storage, or the purpose for storing the data no longer applies (for example, after
        your matter has been fully handled). Mandatory statutory provisions, in particular statutory
        retention periods, remain unaffected.
      </p>
    </section>
    <section id="links" class="flex flex-col gap-3">
      <h2 class="text-xl font-semibold">Links to other providers</h2>
      <p>
        On this website, we link to our profiles on Instagram, Facebook, LinkedIn and GitHub, to WhatsApp
        and to our own websites ostendorf.tech and ostendorf.dev. The provider of Instagram and Facebook is
        Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Ireland; the provider of WhatsApp
        is WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Ireland.
      </p>
      <p>
        These are simple links. Plugins, "like" buttons or other elements of these services are not embedded
        on our website, so no data is transmitted to these providers when you visit our website. Only once
        you click on a link are you forwarded to the respective provider's page; from that point, that
        provider's privacy policy applies. For Instagram, Facebook and WhatsApp you can find them here:
        <a
          class="text-primary underline underline-offset-4"
          href="https://privacycenter.instagram.com/policy/"
          target="_blank"
          rel="noopener noreferrer"
          >Instagram</a
        >,
        <a
          class="text-primary underline underline-offset-4"
          href="https://www.facebook.com/privacy/policy/"
          target="_blank"
          rel="noopener noreferrer"
          >Facebook</a
        >
        and
        <a
          class="text-primary underline underline-offset-4"
          href="https://www.whatsapp.com/legal/privacy-policy-eea"
          target="_blank"
          rel="noopener noreferrer"
          >WhatsApp</a
        >.
      </p>
      <p>
        The links to the phone number and the email address open the phone or mail application of your
        device. This website transmits no data in the process.
      </p>
    </section>
  </div>
</template>
