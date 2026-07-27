-- PHILANTHRO — fiche pédagogique des exercices
-- Ajoute les colonnes nécessaires à une fiche exercice complète (muscles, instructions,
-- conseils, matériel déjà existant) et une colonne illustration_url réservée à une future
-- image/animation/vidéo réelle par exercice. Tant qu'elle est vide, le runner affiche un
-- pictogramme générique par groupe_musculaire (créé pour PHILANTHRO, pas d'image externe).

alter table public.exercises
  add column if not exists illustration_url text,
  add column if not exists instructions text[] not null default '{}',
  add column if not exists conseils text[] not null default '{}',
  add column if not exists muscle_principal text,
  add column if not exists muscles_secondaires text[] not null default '{}';

update public.exercises set
  muscle_principal = 'Quadriceps',
  muscles_secondaires = '{Fessiers,"Ischio-jambiers",Gainage}',
  instructions = array[
    'Pieds écartés largeur de hanches, poitrine haute.',
    'Descends le bassin vers l''arrière comme pour t''asseoir, genoux alignés avec les pieds.',
    'Remonte en poussant dans les talons jusqu''à l''extension complète.'
  ],
  conseils = array[
    'Garde le dos droit tout au long du mouvement.',
    'Ne laisse pas les genoux rentrer vers l''intérieur.',
    'Descends jusqu''à ce que les cuisses soient parallèles au sol si possible.'
  ]
where nom = 'Squat au poids du corps';

update public.exercises set
  muscle_principal = 'Quadriceps',
  muscles_secondaires = '{Fessiers,"Ischio-jambiers"}',
  instructions = array[
    'Debout, pieds joints, mains sur les hanches.',
    'Fais un grand pas en avant et descends le genou arrière près du sol.',
    'Repousse avec la jambe avant pour revenir en position de départ.'
  ],
  conseils = array[
    'Le genou avant ne doit pas dépasser la pointe du pied.',
    'Garde le buste droit.',
    'Alterne les jambes à chaque répétition.'
  ]
where nom = 'Fentes avant';

update public.exercises set
  muscle_principal = 'Quadriceps',
  muscles_secondaires = '{Fessiers,Gainage}',
  instructions = array[
    'Tiens l''haltère verticalement contre la poitrine à deux mains.',
    'Descends en squat en gardant les coudes proches des genoux.',
    'Remonte en poussant dans les talons.'
  ],
  conseils = array[
    'Garde les coudes à l''intérieur des genoux en bas du mouvement.',
    'Ne cambre pas le bas du dos.',
    'Contrôle la descente, ne te laisse pas tomber.'
  ]
where nom = 'Squat gobelet';

update public.exercises set
  muscle_principal = 'Quadriceps',
  muscles_secondaires = '{Fessiers,"Ischio-jambiers",Gainage}',
  instructions = array[
    'Place la barre sur le haut du dos (trapèzes), pieds largeur d''épaules.',
    'Descends en squat en gardant le torse droit.',
    'Remonte en poussant fort dans le sol jusqu''à l''extension complète.'
  ],
  conseils = array[
    'Garde le regard droit devant toi.',
    'Ne laisse pas le bas du dos s''arrondir.',
    'Commence avec une charge légère pour maîtriser la technique.'
  ]
where nom = 'Squat barre';

update public.exercises set
  muscle_principal = 'Quadriceps',
  muscles_secondaires = '{Fessiers,"Ischio-jambiers"}',
  instructions = array[
    'Installe-toi, pieds à plat sur la plateforme largeur d''épaules.',
    'Déverrouille les cales et descends en pliant les genoux.',
    'Pousse la plateforme jusqu''à l''extension sans verrouiller complètement les genoux.'
  ],
  conseils = array[
    'Garde le bas du dos plaqué contre le dossier.',
    'Ne verrouille pas les genoux en fin de mouvement.',
    'Contrôle la phase de descente.'
  ]
where nom = 'Presse à cuisses';

update public.exercises set
  muscle_principal = 'Pectoraux',
  muscles_secondaires = '{Triceps,"Épaules",Gainage}',
  instructions = array[
    'Mains au sol légèrement plus larges que les épaules, corps gainé.',
    'Descends la poitrine vers le sol en gardant les coudes à 45°.',
    'Repousse le sol pour revenir en position haute.'
  ],
  conseils = array[
    'Garde le corps aligné de la tête aux pieds.',
    'Ne laisse pas le bassin s''affaisser.',
    'Respire en descendant, souffle en remontant.'
  ]
where nom = 'Pompes';

update public.exercises set
  muscle_principal = 'Pectoraux',
  muscles_secondaires = '{Triceps,"Épaules"}',
  instructions = array[
    'Allongé sur le banc, un haltère dans chaque main au niveau de la poitrine.',
    'Pousse les haltères vers le haut jusqu''à extension des bras.',
    'Redescends lentement jusqu''à la position de départ.'
  ],
  conseils = array[
    'Garde les pieds bien à plat au sol.',
    'Ne verrouille pas brutalement les coudes en haut.',
    'Contrôle la descente pour protéger les épaules.'
  ]
where nom = 'Développé couché haltères';

update public.exercises set
  muscle_principal = 'Épaules',
  muscles_secondaires = '{Triceps,Gainage}',
  instructions = array[
    'Debout ou assis, un haltère dans chaque main au niveau des épaules.',
    'Pousse les haltères au-dessus de la tête jusqu''à extension.',
    'Redescends contrôlé jusqu''aux épaules.'
  ],
  conseils = array[
    'Évite de cambrer excessivement le bas du dos.',
    'Garde les abdominaux gainés.',
    'Ne verrouille pas trop brutalement les coudes.'
  ]
where nom = 'Développé militaire haltères';

update public.exercises set
  muscle_principal = 'Pectoraux',
  muscles_secondaires = '{Triceps,"Épaules"}',
  instructions = array[
    'Assis, dos plaqué au dossier, poignées au niveau de la poitrine.',
    'Pousse devant toi jusqu''à extension des bras.',
    'Reviens lentement à la position de départ.'
  ],
  conseils = array[
    'Garde les épaules basses, loin des oreilles.',
    'Ne bloque pas la respiration.',
    'Ajuste le siège pour que les poignées soient au niveau de la poitrine.'
  ]
where nom = 'Développé couché machine';

update public.exercises set
  muscle_principal = 'Lombaires',
  muscles_secondaires = '{Fessiers,"Épaules"}',
  instructions = array[
    'Allonge-toi sur le ventre, bras tendus devant toi.',
    'Lève simultanément bras et jambes en gainant le bas du dos.',
    'Redescends lentement sans reposer complètement au sol.'
  ],
  conseils = array[
    'Garde le regard vers le sol pour protéger la nuque.',
    'Contracte les fessiers en haut du mouvement.',
    'Reste fluide, évite les à-coups.'
  ]
where nom = 'Superman';

update public.exercises set
  muscle_principal = 'Dos',
  muscles_secondaires = '{Biceps,"Épaules"}',
  instructions = array[
    'Fixe l''élastique devant toi, tiens une extrémité dans chaque main.',
    'Tire les coudes vers l''arrière en serrant les omoplates.',
    'Reviens lentement à la position de départ.'
  ],
  conseils = array[
    'Garde le dos droit, ne te penche pas en arrière.',
    'Serre bien les omoplates en fin de mouvement.',
    'Contrôle le retour, ne laisse pas l''élastique claquer.'
  ]
where nom = 'Rowing élastique';

update public.exercises set
  muscle_principal = 'Dos',
  muscles_secondaires = '{Biceps}',
  instructions = array[
    'Un genou et une main sur le banc, dos plat, haltère dans l''autre main.',
    'Tire l''haltère vers la hanche en gardant le coude proche du corps.',
    'Redescends contrôlé jusqu''à extension du bras.'
  ],
  conseils = array[
    'Garde le dos plat, évite de tourner le buste.',
    'Serre l''omoplate en haut du mouvement.',
    'Change de côté après la série.'
  ]
where nom = 'Rowing haltère unilatéral';

update public.exercises set
  muscle_principal = 'Dos',
  muscles_secondaires = '{Biceps,"Épaules"}',
  instructions = array[
    'Assis, pieds calés, saisis la poignée bras tendus.',
    'Tire vers le buste en serrant les omoplates.',
    'Reviens lentement à l''extension complète.'
  ],
  conseils = array[
    'Garde le buste droit, évite de te balancer.',
    'Tire avec le dos, pas seulement les bras.',
    'Contrôle la phase de retour.'
  ]
where nom = 'Tirage poulie basse';

update public.exercises set
  muscle_principal = 'Épaules',
  muscles_secondaires = '{"Trapèzes"}',
  instructions = array[
    'Debout, un haltère léger dans chaque main le long du corps.',
    'Lève les bras sur les côtés jusqu''à hauteur des épaules.',
    'Redescends lentement jusqu''à la position de départ.'
  ],
  conseils = array[
    'Garde une légère flexion des coudes.',
    'Ne monte pas plus haut que les épaules.',
    'Utilise une charge légère pour bien maîtriser le mouvement.'
  ]
where nom = 'Élévations latérales haltères';

update public.exercises set
  muscle_principal = 'Épaules',
  muscles_secondaires = '{Triceps,Gainage}',
  instructions = array[
    'Position de pompe avec le bassin haut, corps en forme de V inversé.',
    'Descends la tête vers le sol en pliant les coudes.',
    'Repousse le sol pour revenir en position de départ.'
  ],
  conseils = array[
    'Garde les jambes tendues et le bassin haut.',
    'Regarde vers tes pieds pendant la descente.',
    'Réduis l''amplitude si nécessaire au début.'
  ]
where nom = 'Pompes piquées';

update public.exercises set
  muscle_principal = 'Gainage',
  muscles_secondaires = '{"Épaules",Fessiers}',
  instructions = array[
    'Appui sur les avant-bras et les pointes de pieds, corps aligné.',
    'Contracte les abdominaux et les fessiers.',
    'Maintiens la position sans laisser le bassin descendre.'
  ],
  conseils = array[
    'Ne retiens pas ta respiration.',
    'Garde la tête alignée avec le dos.',
    'Réduis la durée si la forme se dégrade.'
  ]
where nom = 'Gainage (planche)';

update public.exercises set
  muscle_principal = 'Abdominaux',
  muscles_secondaires = '{}',
  instructions = array[
    'Allongé sur le dos, genoux pliés, mains derrière la tête.',
    'Remonte les épaules du sol en contractant les abdominaux.',
    'Redescends lentement sans reposer complètement la tête.'
  ],
  conseils = array[
    'Ne tire pas sur la nuque avec les mains.',
    'Expire en montant, inspire en descendant.',
    'Concentre-toi sur la contraction plutôt que l''amplitude.'
  ]
where nom = 'Crunchs';

update public.exercises set
  muscle_principal = 'Obliques',
  muscles_secondaires = '{Gainage}',
  instructions = array[
    'Assis, buste légèrement incliné en arrière, pieds décollés ou au sol.',
    'Fais pivoter le buste d''un côté puis de l''autre.',
    'Garde les abdominaux gainés tout au long du mouvement.'
  ],
  conseils = array[
    'Bouge à un rythme contrôlé, pas trop rapide.',
    'Garde le dos droit, ne t''affaisse pas.',
    'Pose les pieds au sol si l''exercice est trop difficile.'
  ]
where nom = 'Russian twist';

update public.exercises set
  muscle_principal = 'Cardio',
  muscles_secondaires = '{"Épaules",Jambes}',
  instructions = array[
    'Debout, pieds joints, bras le long du corps.',
    'Saute en écartant bras et jambes simultanément.',
    'Reviens à la position de départ en un seul mouvement fluide.'
  ],
  conseils = array[
    'Atterris en douceur sur la pointe des pieds.',
    'Garde un rythme régulier.',
    'Adapte l''amplitude selon ton niveau.'
  ]
where nom = 'Jumping jacks';

update public.exercises set
  muscle_principal = 'Cardio',
  muscles_secondaires = '{Jambes,Pectoraux,Gainage}',
  instructions = array[
    'Depuis la position debout, descends en squat et pose les mains au sol.',
    'Envoie les jambes en arrière en position de planche puis fais une pompe.',
    'Ramène les pieds vers les mains et saute verticalement.'
  ],
  conseils = array[
    'Adapte le rythme à ton niveau, la technique avant la vitesse.',
    'Garde le dos droit pendant la phase de planche.',
    'Simplifie l''exercice (sans saut) si besoin.'
  ]
where nom = 'Burpees';

update public.exercises set
  muscle_principal = 'Cardio',
  muscles_secondaires = '{Gainage,Jambes}',
  instructions = array[
    'Position de planche haute, mains sous les épaules.',
    'Ramène un genou vers la poitrine puis alterne rapidement.',
    'Garde le bassin stable tout au long du mouvement.'
  ],
  conseils = array[
    'Ne laisse pas le bassin monter ou descendre.',
    'Garde un rythme soutenu mais contrôlé.',
    'Respire régulièrement.'
  ]
where nom = 'Mountain climbers';

update public.exercises set
  muscle_principal = 'Cardio',
  muscles_secondaires = '{Mollets,"Épaules"}',
  instructions = array[
    'Tiens les poignées de la corde de chaque côté du corps.',
    'Fais tourner la corde avec les poignets et saute légèrement pour la laisser passer.',
    'Garde un rythme régulier et des sauts courts.'
  ],
  conseils = array[
    'Atterris sur la pointe des pieds, genoux légèrement fléchis.',
    'Garde les coudes proches du corps.',
    'Commence à rythme lent pour trouver la coordination.'
  ]
where nom = 'Corde à sauter';
