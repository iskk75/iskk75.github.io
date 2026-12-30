/* =====================================================================
   projets.js : TOUTES les réalisations du portfolio, au même endroit.

   Pour ajouter une réalisation : copier un bloc { ... }, le coller à la
   fin de la liste et modifier le texte. La grille des réalisations, la
   fenêtre de détail et le tableau de synthèse E5 se mettent à jour seuls.

   Champs facultatifs :
   - missions   : liste simple, affichée sous le titre « Missions »
   - details    : rubriques libres, chacune { titre, texte } ou { titre, liste }
   - image      : visuel de la carte et de la fiche (dossier img/), avec imageAlt
   - documents  : fichiers liés, chacun { label, href, telecharger: true/false }
                  (les PDF s'ouvrent dans la visionneuse document.html,
                   les fichiers avec telecharger: true se téléchargent)

   Chaque réalisation a sa propre page : projet.html?ref=RP-01, etc.
   ===================================================================== */

/* Les 6 compétences du bloc 1 du BTS SIO (colonnes du tableau E5) */
const COMPETENCES = {
  "B1.1": "Gérer le patrimoine informatique",
  "B1.2": "Répondre aux incidents et aux demandes d'assistance et d'évolution",
  "B1.3": "Développer la présence en ligne de l'organisation",
  "B1.4": "Travailler en mode projet",
  "B1.5": "Mettre à disposition des utilisateurs un service informatique",
  "B1.6": "Organiser son développement professionnel"
};

const PROJETS = [
  {
    ref: "RP-01",
    image: "img/rp-01.jpg",
    imageAlt: "Terminaux mobiles Android alignés sur leur station de charge, prêts à être configurés",
    titre: "Déploiement de terminaux mobiles par MDM",
    cadre: "Alternance",
    lieu: "ZETES France, Antony",
    periode: "",
    resume: "Préparation et configuration de 3 à 300 terminaux Honeywell et Zebra par commande, via le MDM SOTI, pour Carrefour, DHL, Renault…",
    contexte: "ZETES prépare et configure des terminaux mobiles industriels (terminaux de poche, PDA, tablettes Honeywell et Zebra) pour des clients de la grande distribution, de la logistique et de l'industrie : Boulanger, Carrefour, DHL, Lactalis, Renault, Brink's, ainsi que des commerçants indépendants. Les commandes allaient de 3 à 300 terminaux, livrés surtout en France et parfois à l'étranger. La réception et l'expédition des colis étaient gérées par un service logistique dédié.",
    details: [
      { titre: "Mon rôle", texte: "Pendant deux ans d'alternance, je préparais les terminaux avant leur livraison (mise à jour, configuration dans le MDM, tests, traçabilité), puis j'assurais le support auprès des clients et des fournisseurs une fois le matériel déployé." },
      { titre: "Procédure de préparation", liste: [
        "Prise en charge des terminaux et vérification du matériel",
        "Étiquetage et enregistrement dans le fichier de suivi Excel pour la traçabilité",
        "Installation des mises à jour du système Android",
        "Inscription du terminal dans le MDM SOTI",
        "Application du profil du client : applications, paramètres, mode kiosque",
        "Tests et validation de la configuration avant le déploiement à grande échelle",
        "Remise des terminaux au service logistique pour l'expédition"
      ] },
      { titre: "Mes actions dans SOTI", liste: [
        "Création de profils de configuration",
        "Déploiement (« push ») d'applications sur les terminaux",
        "Verrouillage des terminaux en mode kiosque",
        "Prise de contrôle à distance d'un terminal pour aider au support",
        "Déplacement des terminaux vers le bon groupe du réseau du client"
      ] },
      { titre: "À savoir", texte: "Certaines actions dans SOTI, irréversibles sur le parc d'un client, étaient réservées aux techniciens confirmés. J'ai appris à travailler dans ce cadre et à faire valider les opérations sensibles." },
      { titre: "Problèmes rencontrés et solutions", liste: [
        "Terminal qui ne s'inscrit pas dans SOTI : connexion du terminal à la console SOTI pour diagnostiquer et corriger son inscription depuis l'interface",
        "Mise à jour Android qui échoue : réinitialisation du terminal aux paramètres d'usine, puis reprise complète de la procédure",
        "Incident matériel : suivi du dossier avec le fournisseur (Honeywell ou Zebra) jusqu'à la résolution"
      ] }
    ],
    outils: ["MDM SOTI", "Android", "Honeywell", "Zebra", "Excel"],
    competences: ["B1.1", "B1.2", "B1.5"],
    documents: [
      { label: "Voir la présentation et la procédure (PDF)", href: "RP-01-ZETES-Deploiement-terminaux-MDM.pdf" },
      { label: "PowerPoint (.pptx)", href: "RP-01-ZETES-Deploiement-terminaux-MDM.pptx", telecharger: true }
    ]
  },
  {
    ref: "RP-02",
    image: "img/rp-02.svg",
    imageAlt: "Schéma du domaine issak.local : trois unités d'organisation et leurs utilisateurs",
    titre: "Infrastructure Active Directory",
    cadre: "Formation",
    lieu: "IPSSI, Serris",
    periode: "nov. – déc. 2026 · laboratoire VMware",
    resume: "Domaine issak.local sous Windows Server 2022 : DNS, DHCP, trois services, partages protégés par groupe, script d'ouverture de session et GPO.",
    contexte: "Mettre en place l'infrastructure d'identité d'une petite entreprise de trois services (Administration, Recherche et développement, Ventes) : comptes centralisés, adressage automatique, fichiers partagés par service et postes configurés automatiquement. Ce domaine sert aussi de base au projet GLPI (RP-05).",
    details: [
      { titre: "Architecture", texte: "Un contrôleur de domaine SRV-AD sous Windows Server 2022 (adresse fixe 192.168.182.10 : AD DS, DNS, DHCP, partages et GPO) et un poste PC-CLIENT01 sous Windows 10 (adresse attribuée par DHCP), sur le réseau NAT de VMware 192.168.182.0/24, dont le DHCP intégré a été désactivé." },
      { titre: "Réalisation", liste: [
        "Promotion du serveur en contrôleur de domaine : nouvelle forêt issak.local, nom NetBIOS ISSAK",
        "DNS : zone directe issak.local et zone inversée 182.168.192.in-addr.arpa, validées par nslookup",
        "DHCP : étendue 192.168.182.0/24 avec les options 003 (passerelle), 006 (DNS) et 015 (nom de domaine)",
        "Annuaire : trois unités d'organisation, trois groupes de sécurité globaux et six utilisateurs, en partie créés en PowerShell (New-ADUser)",
        "Partages : second disque DATA réservé aux données, partage issak avec droits NTFS par groupe et énumération basée sur l'accès (ABE)",
        "Script d'ouverture de session connexion.bat (lecteur réseau E:) et GPO_FondEcran liée au domaine",
        "Poste client joint au domaine, puis tests avec whoami /groups, gpresult et accès aux dossiers de chaque service"
      ] },
      { titre: "Problèmes rencontrés et solutions", liste: [
        "Comptes parasites d'une seule lettre après une erreur de boucle PowerShell : repérés par un filtre sur la longueur du nom, puis supprimés avec Remove-ADUser",
        "Erreur système 67 sur net use : le disque DATA était passé hors ligne après un arrêt brutal ; remis en ligne avec Set-Disk, puis redémarrage du service LanmanServer"
      ] },
      { titre: "Résultat", texte: "Les utilisateurs se connectent avec leur compte de domaine, reçoivent automatiquement leur configuration réseau, retrouvent leur lecteur réseau et ne voient que les dossiers de leur service." }
    ],
    documents: [
      { label: "Voir la présentation (PDF)", href: "RP-02-Active-Directory-issak.local.pdf" },
      { label: "PowerPoint (.pptx)", href: "RP-02-Active-Directory-issak.local.pptx", telecharger: true },
      { label: "Compte rendu Active Directory (PDF, 17 pages)", href: "CR_Active_Directory_issak.local.pdf", telecharger: false }
    ],
    outils: ["Windows Server 2022", "AD DS", "DNS", "DHCP", "GPO", "NTFS", "PowerShell", "Windows 10", "VMware Workstation"],
    competences: ["B1.4", "B1.5"]
  },
  {
    ref: "RP-03",
    image: "img/rp-03.svg",
    imageAlt: "Topologie réseau : RtA actif et RtA-bis en secours derrière l'adresse virtuelle HSRP, reliés à la zone OSPF",
    titre: "Routage inter-VLAN, OSPF et haute disponibilité HSRP",
    cadre: "Formation",
    lieu: "IPSSI, Serris",
    periode: "oct. 2026 · Cisco Packet Tracer",
    resume: "Deux VLAN reliés par un routeur (Router-on-a-Stick), puis quatre sites reliés par OSPF et une passerelle redondante HSRP qui maintient le service pendant une panne.",
    contexte: "Deux TP complémentaires : séparer les postes par VLAN tout en les faisant communiquer par un routeur, puis relier plusieurs sites avec un routage dynamique qui contourne les pannes et supprimer le point unique de défaillance de la passerelle d'un site.",
    details: [
      { titre: "Partie 1 · Routage inter-VLAN", liste: [
        "Sécurisation de base du routeur 2911 et du switch 2960 : mots de passe console et VTY, enable secret, bannière, SSH version 2",
        "VLAN 10 (192.168.10.0/24) et VLAN 20 (192.168.20.0/24), ports des PC en mode access",
        "Port Gig0/1 en trunk 802.1Q, sous-interfaces G0/0.10 et G0/0.20 sur le routeur",
        "Test : PC1 (VLAN 10) joint PC4 (VLAN 20), TTL 127 qui prouve le passage par le routeur"
      ] },
      { titre: "Partie 2 · OSPF et HSRP", liste: [
        "NAT overload sur les routeurs des sous-traitants, qui utilisent le même réseau privé",
        "OSPF processus 1, area 0, router-id par routeur, interfaces LAN en passive-interface",
        "Vérifications : voisins en état FULL, routes apprises [110/65], accès web aux serveurs distants",
        "Coupure d'un lien : OSPF recalcule et passe par un autre routeur (coût 129) ; bandwidth 64 porte le coût à 1562",
        "HSRP groupe 10 entre RtA et RtA-bis, adresse virtuelle 192.168.0.252, priorité 150 et preempt"
      ] },
      { titre: "Problèmes rencontrés et solutions", liste: [
        "Le sujet indiquait le port Fa0/11 alors que PC3 était câblé sur Fa0/10 : configuration faite selon le câblage réel, après vérification",
        "Avant OSPF, les PC ne traversaient pas les routeurs de liaison : routes inconnues, corrigé par le routage dynamique"
      ] },
      { titre: "Résultat", texte: "Le réseau est segmenté, routé automatiquement et tolérant à la panne : lien coupé ou routeur RtA débranché, PC-A continue de joindre Serv-E sans aucune modification." },
      { titre: "Pistes d'amélioration", liste: [
        "ACL entre VLAN (par exemple interdire le VLAN 30 vers le VLAN 40)",
        "Authentification OSPF entre routeurs",
        "HSRP sur les autres sites"
      ] }
    ],
    documents: [
      { label: "Voir la présentation (PDF)", href: "RP-03-Routage-VLAN-OSPF-HSRP.pdf" },
      { label: "PowerPoint (.pptx)", href: "RP-03-Routage-VLAN-OSPF-HSRP.pptx", telecharger: true },
      { label: "Compte rendu Router-on-a-Stick (PDF, 7 pages)", href: "CR_TP_InterVLAN_Router-on-a-Stick.pdf", telecharger: false },
      { label: "Compte rendu OSPF et HSRP (PDF, 7 pages)", href: "CR_TP_OSPF_HSRP.pdf", telecharger: false }
    ],
    outils: ["Cisco IOS", "Packet Tracer", "Routeur 2911", "Switch 2960", "802.1Q", "OSPF", "NAT", "HSRP", "SSH"],
    competences: ["B1.4", "B1.5"]
  },
  {
    ref: "RP-04",
    image: "img/rp-04.svg",
    imageAlt: "Illustration d'une baie serveur dans laquelle un serveur est en cours d'installation",
    titre: "Installation de serveurs en datacenter",
    cadre: "Alternance",
    lieu: "JILITI, Rungis",
    periode: "2025 – 2026",
    resume: "Du quai de chargement jusqu'au rack : réception, contrôle, montage, câblage et mise sous tension.",
    contexte: "De nouveaux serveurs devaient être mis en place dans un datacenter. J'ai pris en charge la partie physique, de leur arrivée sur le site jusqu'à leur installation dans les baies.",
    missions: [
      "Réception des serveurs au quai de chargement et contrôle du bon de livraison",
      "Vérification de l'état du matériel et relevé des numéros de série",
      "Acheminement vers la salle serveurs en respectant les règles d'accès du site",
      "Montage des rails et installation des serveurs dans les racks",
      "Câblage électrique et réseau, puis étiquetage des câbles",
      "Mise sous tension, contrôle des voyants et mise à jour de l'inventaire"
    ],
    outils: ["Racks 19 pouces", "PDU", "RJ45 et fibre", "Étiqueteuse", "Ticketing"],
    competences: ["B1.1", "B1.5"]
  },
  {
    ref: "RP-05",
    image: "img/rp-05.jpg",
    imageAlt: "Logo de GLPI, le logiciel libre de gestion de parc et d'assistance",
    titre: "Gestion de parc avec GLPI et Active Directory",
    cadre: "Formation",
    lieu: "IPSSI, Serris",
    periode: "nov. – déc. 2026 · laboratoire VMware",
    resume: "GLPI 10 sous Debian, connexion des utilisateurs par LDAP, inventaire automatique des postes par un agent déployé par GPO, puis mise à jour de GLPI.",
    contexte: "Centraliser l'inventaire du parc et l'assistance aux utilisateurs avec GLPI, en s'appuyant sur le domaine issak.local (RP-02) : les utilisateurs se connectent avec leur compte Windows et les postes s'inventorient tout seuls.",
    details: [
      { titre: "Architecture", texte: "Un serveur debian-glpi sous Debian 12 (adresse fixe 192.168.182.20 : Apache, PHP 8.2, MariaDB et GLPI), le contrôleur de domaine SRV-AD et le poste PC-CLIENT01 sous Windows 10, membre du domaine." },
      { titre: "Réalisation", liste: [
        "Installation de la pile Apache, MariaDB et PHP 8.2, et d'une base glpi avec un utilisateur dédié (moindre privilège)",
        "Installation de GLPI 10.0.17 depuis l'archive officielle, puis sécurisation : script d'installation supprimé, cookies de session en HttpOnly, mots de passe par défaut changés",
        "Liaison LDAP avec l'annuaire par un compte de service en lecture seule ; seuls les comptes actifs peuvent se connecter",
        "Profil Self-Service pour les utilisateurs du domaine, qui créent et suivent leurs tickets",
        "Déploiement silencieux de GLPI Agent 1.21 par un script de démarrage dans GPO_AgentGLPI, après vérification de l'empreinte SHA-256",
        "Inventaire automatique de PC-CLIENT01 : fabricant, modèle, numéro de série, système et logiciels",
        "Mise à jour de 10.0.17 vers 10.0.28 avec instantané, sauvegarde SQL et des fichiers, conservation de la clé glpicrypt.key et migration de la base"
      ] },
      { titre: "Problèmes rencontrés et solutions", liste: [
        "Agent non installé : diagnostic par élimination (gpresult, journaux, registre, Get-GPOReport) ; le script n'avait pas été enregistré dans la GPO",
        "Inventaire non reçu : l'agent lancé en mode verbeux a montré que l'option d'inventaire n'était pas sauvegardée côté serveur",
        "Mot de passe root de la Debian perdu : réinitialisation par GRUB (init=/bin/bash), qui montre pourquoi l'accès console doit être protégé"
      ] },
      { titre: "Résultat", texte: "Le parc est géré de façon centralisée : connexion à GLPI avec le compte de domaine, agent installé automatiquement sur les postes, inventaire sans saisie manuelle et GLPI à jour des correctifs de sécurité de sa branche." },
      { titre: "Pistes d'amélioration", liste: [
        "HTTPS pour GLPI et LDAPS (port 636) pour l'annuaire",
        "Racine web d'Apache sur le dossier public de GLPI",
        "Sauvegardes automatisées et externalisées",
        "Inscription de l'inventaire au registre des traitements (RGPD)"
      ] }
    ],
    documents: [
      { label: "Voir la présentation (PDF)", href: "RP-05-GLPI-Active-Directory.pdf" },
      { label: "PowerPoint (.pptx)", href: "RP-05-GLPI-Active-Directory.pptx", telecharger: true },
      { label: "Compte rendu complet GLPI et Active Directory (PDF, 43 pages)", href: "CR_TP_GLPI_AD.pdf", telecharger: false }
    ],
    outils: ["GLPI 10", "GLPI Agent", "Debian 12", "Apache", "MariaDB", "PHP 8.2", "LDAP", "GPO", "VMware Workstation"],
    competences: ["B1.1", "B1.2", "B1.5"]
  },
  {
    ref: "RP-06",
    image: "img/rp-06.svg",
    imageAlt: "Fenêtre de navigateur affichant le portfolio et son globe réseau en 3D",
    titre: "Portfolio professionnel",
    cadre: "Projet personnel",
    lieu: "GitHub Pages",
    periode: "2026",
    resume: "Ce site : plusieurs pages en HTML, CSS et JavaScript, une scène 3D three.js, hébergé sur GitHub Pages.",
    contexte: "Présenter mon parcours et mes compétences aux jurys et aux recruteurs, avec un site simple à mettre à jour.",
    missions: [
      "Structure du site en HTML sémantique",
      "Mise en page responsive en CSS (ordinateur et mobile)",
      "Site en plusieurs pages (parcours, réalisations, travaux, synthèse E5, veille, contact) avec un menu commun",
      "Réalisations stockées dans un seul fichier JavaScript, d'où sont générés la grille, les fiches et le tableau E5",
      "Visionneuse intégrée : les PDF s'ouvrent dans le site, sans nouvel onglet",
      "Versionnement avec Git et hébergement sur GitHub Pages"
    ],
    outils: ["HTML", "CSS", "JavaScript", "Git", "GitHub Pages"],
    competences: ["B1.3", "B1.6"]
  }
];

/* Documents qui ne sont pas liés à une réalisation, affichés dans la
   visionneuse document.html (titre affiché et page de retour). Les PDF des
   réalisations y sont ajoutés automatiquement depuis PROJETS. */
const DOCUMENTS = {
  "CR_TP_DATACLOUD_Services.pdf": { titre: "DATACLOUD SERVICES : réseau segmenté et sécurisé", rubrique: "Autres travaux · Compte rendu", retour: "travaux.html" },
  "CR_TP_QoS_Cisco.pdf": { titre: "Qualité de service sur un routeur Cisco", rubrique: "Autres travaux · Compte rendu", retour: "travaux.html" },
  "CR_TP_ACL_IPv4.pdf": { titre: "Listes de contrôle d'accès IPv4", rubrique: "Autres travaux · Compte rendu", retour: "travaux.html" },
  "CR_TP_TrueNAS.pdf": { titre: "NAS TrueNAS CORE 13", rubrique: "Autres travaux · Compte rendu", retour: "travaux.html" },
  "Certificat_scolarite_BTS_SIO_2025-2026.pdf": { titre: "Certificat de scolarité 2025-2026", rubrique: "Parcours · Attestation", retour: "parcours.html" },
  "cv-issak-dirir.pdf": { titre: "Curriculum vitæ", rubrique: "CV", retour: "index.html" }
};
