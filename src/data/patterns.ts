/**
 * Clinical posture models shown on /vanliga-monster.
 * Muscle and exercise ids must already exist in the site data.
 * An exercise is only listed when the index tags it to one of the pattern's muscles.
 */

export type PatternExercise = {
    id: string;
    /** Muscle the link opens on /ovningar. Must be one of this pattern's muscles and one of the exercise's tags. */
    muscleId: string;
};

export type Pattern = {
    id: string;
    title: string;
    text: string;
    tight: string[];
    weak: string[];
    exercises: PatternExercise[];
};

export const PATTERNS: Pattern[] = [
    {
        id: 'ovre-korsat',
        title: 'Övre korsat syndrom',
        text: 'Övre korsat syndrom brukar beskrivas som ett kors kring nacke och skuldergördel. Några muskler nämns som spända eller överaktiva, andra som svaga eller underaktiva.',
        tight: [
            'trapezius_desc',
            'levator_scapulae',
            'pectoralis_major',
            'pectoralis_minor',
            'sternocleidomastoideus',
            'suboccipitals'
        ],
        weak: ['deep_neck_flexors', 'trapezius_asc', 'trapezius_trans', 'serratus_anterior'],
        exercises: [
            { id: 'Side_Neck_Stretch', muscleId: 'trapezius_desc' },
            { id: 'Chin_To_Chest_Stretch', muscleId: 'levator_scapulae' },
            { id: 'Elbows_Back', muscleId: 'pectoralis_major' },
            { id: 'Band_Pull_Apart', muscleId: 'trapezius_trans' }
        ]
    },
    {
        id: 'framatskjutet-huvud',
        title: 'Framåtskjutet huvud',
        text: 'Framåtskjutet huvud brukar beskrivas som att huvudet ligger längre fram än bröstkorgen. Mönstret nämns ofta tillsammans med övre korsat syndrom.',
        tight: ['suboccipitals', 'sternocleidomastoideus', 'levator_scapulae', 'trapezius_desc'],
        weak: ['deep_neck_flexors'],
        exercises: [
            { id: 'Side_Neck_Stretch', muscleId: 'sternocleidomastoideus' },
            { id: 'Chin_To_Chest_Stretch', muscleId: 'trapezius_desc' }
        ]
    },
    {
        id: 'rundade-axlar',
        title: 'Rundade axlar',
        text: 'Rundade eller framåtroterade axlar brukar beskrivas som att skulderbladen ligger längre från ryggraden. Bröstmusklerna är de som oftast nämns som spända.',
        tight: ['pectoralis_major', 'pectoralis_minor'],
        weak: ['trapezius_trans', 'trapezius_asc', 'rhomboids', 'serratus_anterior'],
        exercises: [
            { id: 'Elbows_Back', muscleId: 'pectoralis_major' },
            { id: 'Band_Pull_Apart', muscleId: 'rhomboids' }
        ]
    },
    {
        id: 'nedre-korsat',
        title: 'Nedre korsat syndrom',
        text: 'Nedre korsat syndrom brukar beskrivas som ett kors kring bäcken och ländrygg. Höftböjare och ryggens muskler nämns ofta på ena sidan, säte och bål på den andra.',
        tight: ['iliopsoas', 'rectus_femoris', 'tensor_fasciae_latae', 'erector_spinae', 'quadratus_lumborum'],
        weak: ['gluteus_maximus', 'gluteus_medius', 'rectus_abdominis'],
        exercises: [
            { id: 'Kneeling_Hip_Flexor', muscleId: 'rectus_femoris' },
            { id: 'Chair_Lower_Back_Stretch', muscleId: 'erector_spinae' },
            { id: 'Cat_Stretch', muscleId: 'quadratus_lumborum' },
            { id: 'Knee_Across_The_Body', muscleId: 'tensor_fasciae_latae' },
            { id: 'Butt_Lift_Bridge', muscleId: 'gluteus_maximus' },
            { id: 'Dead_Bug', muscleId: 'rectus_abdominis' },
            { id: 'Monster_Walk', muscleId: 'gluteus_medius' }
        ]
    }
];
