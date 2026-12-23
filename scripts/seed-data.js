const fs = require('fs');
const path = require('path');

const doctors = [
  { id: 'doc-1', name: 'Dr. Sarah Jenkins', email: 'doctor@medisync.com', specialization: 'Interventional Cardiology', department: 'Cardiology', consultationFee: 150 },
  { id: 'doc-2', name: 'Dr. Alex Mercer', email: 'pediatrician@medisync.com', specialization: 'Pediatric Allergy', department: 'Pediatrics', consultationFee: 120 },
  { id: 'doc-3', name: 'Dr. Marcus Vance', email: 'neurologist@medisync.com', specialization: 'Neuro-Oncology & Brain Surgery', department: 'Neurology', consultationFee: 180 },
  { id: 'doc-4', name: 'Dr. Elena Rostova', email: 'orthopedics@medisync.com', specialization: 'Joint Reconstruction & Trauma', department: 'Orthopedics', consultationFee: 160 },
  { id: 'doc-5', name: 'Dr. Rajesh Kumar', email: 'dermatology@medisync.com', specialization: 'Clinical & Cosmetic Dermatology', department: 'Dermatology', consultationFee: 130 },
  { id: 'doc-6', name: 'Dr. Sophia Chen', email: 'obgyn@medisync.com', specialization: 'Reproductive Endocrinology', department: 'Gynecology & Obstetrics', consultationFee: 155 },
  { id: 'doc-7', name: 'Dr. David Miller', email: 'oncology@medisync.com', specialization: 'Radiation Oncology & Immunotherapy', department: 'Oncology', consultationFee: 200 },
  { id: 'doc-8', name: 'Dr. Priya Sharma', email: 'psychiatry@medisync.com', specialization: 'Behavioral Health & Neuropsychiatry', department: 'Psychiatry', consultationFee: 140 },
  { id: 'doc-9', name: 'Dr. Robert Taylor', email: 'surgery@medisync.com', specialization: 'Minimally Invasive Surgery', department: 'General Surgery', consultationFee: 175 },
  { id: 'doc-10', name: 'Dr. Emily White', email: 'ophthalmology@medisync.com', specialization: 'Cataract & Refractive Eye Surgery', department: 'Ophthalmology', consultationFee: 145 }
];

const patientDataByDoc = [
  // Doc 1 - Cardiology
  {
    docId: 'doc-1',
    docName: 'Dr. Sarah Jenkins',
    patients: [
      { id: 'pat-1001', name: 'John Doe', email: 'patient@medisync.com', phone: '+1 555-0199', dob: '1990-05-15', gender: 'Male', bloodGroup: 'O+', address: '123 Health Ave, Boston MA 02111', history: ['Hypertension (Diagnosed 2023)', 'Mild Asthma (Diagnosed 2021)', 'Seasonal Allergies'], reason: 'Monthly cardiac arterial status review', status: 'completed', type: 'online' },
      { id: 'pat-1002', name: 'Alice Johnson', email: 'alice.j@example.com', phone: '+1 555-0212', dob: '1985-11-23', gender: 'Female', bloodGroup: 'A-', address: '456 Elm St, Quincy MA 02169', history: ['Type 2 Diabetes (Diagnosed 2022)'], reason: 'Hypertension screening and high vitals review', status: 'accepted', type: 'online' },
      { id: 'pat-1003', name: 'Marcus Thorne', email: 'm.thorne@example.com', phone: '+1 555-0301', dob: '1968-04-12', gender: 'Male', bloodGroup: 'B+', address: '789 Beacon St, Boston MA 02215', history: ['Essential Hypertension (2020)', 'Atrial Fibrillation (2024)'], reason: 'Atrial fibrillation Holter monitor review', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1004', name: 'Eleanor Vance', email: 'evance@example.com', phone: '+1 555-0302', dob: '1962-09-28', gender: 'Female', bloodGroup: 'O-', address: '321 Commonwealth Ave, Boston MA 02116', history: ['Coronary Artery Disease (2021)', 'Hyperlipidemia'], reason: 'Coronary artery disease lipid evaluation', status: 'pending', type: 'online' },
      { id: 'pat-1005', name: 'Samuel Wright', email: 'swright@example.com', phone: '+1 555-0303', dob: '1974-01-15', gender: 'Male', bloodGroup: 'AB+', address: '654 Tremont St, Boston MA 02118', history: ['Congestive Heart Failure Stage II (2023)'], reason: 'Heart failure medication titration checkup', status: 'completed', type: 'walk-in' },
      { id: 'pat-1006', name: 'Beatrice Gable', email: 'bgable@example.com', phone: '+1 555-0304', dob: '1965-07-04', gender: 'Female', bloodGroup: 'A+', address: '987 Boylston St, Boston MA 02116', history: ['Angina Pectoris (2022)', 'Post-Angioplasty Stent'], reason: 'Angina pectoris stress test review', status: 'pending', type: 'online' }
    ]
  },
  // Doc 2 - Pediatrics
  {
    docId: 'doc-2',
    docName: 'Dr. Alex Mercer',
    patients: [
      { id: 'pat-1007', name: 'Liam Hemsworth Jr', email: 'liam.jr@example.com', phone: '+1 555-0307', dob: '2016-03-10', gender: 'Male', bloodGroup: 'O+', address: '14 Cambridge St, Cambridge MA 02139', history: ['Pediatric Asthma (2020)', 'Peanut Allergy'], reason: 'Pediatric asthma inhaler adjustment', status: 'completed', type: 'walk-in' },
      { id: 'pat-1008', name: 'Sophia Martinez', email: 'smartinez@example.com', phone: '+1 555-0308', dob: '2019-08-22', gender: 'Female', bloodGroup: 'A+', address: '88 Harvard Ave, Allston MA 02134', history: ['Atopic Dermatitis (2021)', 'Seasonal Allergic Rhinitis'], reason: 'Eczema flare-up & topical allergy check', status: 'accepted', type: 'online' },
      { id: 'pat-1009', name: 'Ethan Hawkins', email: 'ethan.h@example.com', phone: '+1 555-0309', dob: '2014-11-05', gender: 'Male', bloodGroup: 'B-', address: '55 Broadway, Somerville MA 02145', history: ['Type 1 Diabetes Mellitus (2020)', 'Celiac Disease'], reason: 'Type 1 diabetes HbA1c review', status: 'pending', type: 'walk-in' },
      { id: 'pat-1010', name: 'Chloe Bennett', email: 'chloe.b@example.com', phone: '+1 555-0310', dob: '2021-02-18', gender: 'Female', bloodGroup: 'O-', address: '102 Main St, Brookline MA 02445', history: ['Recurrent Otitis Media (2023)'], reason: 'Recurrent otitis media follow-up', status: 'completed', type: 'online' },
      { id: 'pat-1011', name: 'Noah Patel', email: 'noah.p@example.com', phone: '+1 555-0311', dob: '2018-06-30', gender: 'Male', bloodGroup: 'AB-', address: '42 Mass Ave, Cambridge MA 02138', history: ['Pediatric Growth Assessment', 'Mild Lactose Intolerance'], reason: 'Pediatric wellness & growth milestone check', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1012', name: 'Olivia Ruiz', email: 'olivia.r@example.com', phone: '+1 555-0312', dob: '2012-12-14', gender: 'Female', bloodGroup: 'A-', address: '77 Centre St, Newton MA 02458', history: ['Juvenile Idiopathic Arthritis (2022)'], reason: 'Juvenile arthritis joint mobility evaluation', status: 'pending', type: 'online' }
    ]
  },
  // Doc 3 - Neurology
  {
    docId: 'doc-3',
    docName: 'Dr. Marcus Vance',
    patients: [
      { id: 'pat-1013', name: 'Victor Hugo', email: 'vhugo@example.com', phone: '+1 555-0313', dob: '1978-02-14', gender: 'Male', bloodGroup: 'O+', address: '12 Paris St, Boston MA 02115', history: ['Generalized Epilepsy (2019)', 'Seizure Disorders'], reason: 'Seizure frequency log & EEG review', status: 'completed', type: 'walk-in' },
      { id: 'pat-1014', name: 'Diana Prince', email: 'diana.p@example.com', phone: '+1 555-0314', dob: '1992-05-08', gender: 'Female', bloodGroup: 'B+', address: '500 Atlantic Ave, Boston MA 02210', history: ['Chronic Migraine with Aura (2021)'], reason: 'Chronic migraine prophylaxis check', status: 'accepted', type: 'online' },
      { id: 'pat-1015', name: 'Arthur Pendelton', email: 'apendelton@example.com', phone: '+1 555-0315', dob: '1959-10-19', gender: 'Male', bloodGroup: 'A+', address: '33 Oxford St, Cambridge MA 02138', history: ['Idiopathic Parkinson Disease (2023)'], reason: 'Parkinsons motor assessment & L-dopa adjustment', status: 'pending', type: 'walk-in' },
      { id: 'pat-1016', name: 'Clara Oswald', email: 'clara.neuropat@example.com', phone: '+1 555-0316', dob: '1995-04-03', gender: 'Female', bloodGroup: 'O-', address: '18 Time Lord Way, Boston MA 02110', history: ['Relapsing-Remitting Multiple Sclerosis (2022)'], reason: 'Multiple sclerosis MRI brain lesion check', status: 'completed', type: 'online' },
      { id: 'pat-1017', name: 'Benjamin Franklin', email: 'bfranklin@example.com', phone: '+1 555-0317', dob: '1967-01-17', gender: 'Male', bloodGroup: 'AB+', address: '100 Freedom Trail, Boston MA 02108', history: ['Trigeminal Neuralgia (2020)'], reason: 'Trigeminal neuralgia pain relief evaluation', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1018', name: 'Hannah Abbott', email: 'hannah.a@example.com', phone: '+1 555-0318', dob: '2000-08-11', gender: 'Female', bloodGroup: 'A-', address: '204 Huntington Ave, Boston MA 02115', history: ['Post-Concussion Syndrome (2024)'], reason: 'Post-concussion cognitive & balance check', status: 'pending', type: 'online' }
    ]
  },
  // Doc 4 - Orthopedics
  {
    docId: 'doc-4',
    docName: 'Dr. Elena Rostova',
    patients: [
      { id: 'pat-1019', name: 'Robert Baratheon', email: 'rbaratheon@example.com', phone: '+1 555-0319', dob: '1971-06-20', gender: 'Male', bloodGroup: 'O+', address: '1 Storms End Rd, Boston MA 02114', history: ['Bilateral Knee Osteoarthritis (2021)'], reason: 'Bilateral knee osteoarthritis injection review', status: 'completed', type: 'walk-in' },
      { id: 'pat-1020', name: 'Samantha Carter', email: 'scarter@example.com', phone: '+1 555-0320', dob: '1997-03-15', gender: 'Female', bloodGroup: 'A+', address: '404 Stargate Way, Boston MA 02215', history: ['Right ACL Reconstruction Recovery (2024)'], reason: 'ACL reconstruction post-op physical therapy review', status: 'accepted', type: 'online' },
      { id: 'pat-1021', name: 'George Cooper', email: 'gcooper@example.com', phone: '+1 555-0321', dob: '1980-09-02', gender: 'Male', bloodGroup: 'B-', address: '88 Medford St, Malden MA 02148', history: ['L4-L5 Lumbar Disc Herniation (2023)'], reason: 'Lumbar disc hernia sciatica follow-up', status: 'pending', type: 'walk-in' },
      { id: 'pat-1022', name: 'Helen Mirren', email: 'hmirren@example.com', phone: '+1 555-0322', dob: '1958-07-26', gender: 'Female', bloodGroup: 'O-', address: '12 Royal Row, Boston MA 02116', history: ['Postmenopausal Osteoporosis (2020)'], reason: 'Osteoporosis DEXA scan review', status: 'completed', type: 'online' },
      { id: 'pat-1023', name: 'Derek Shepherd', email: 'dshepherd@example.com', phone: '+1 555-0323', dob: '1984-11-30', gender: 'Male', bloodGroup: 'AB-', address: '90 Grey St, Boston MA 02118', history: ['Left Shoulder Rotator Cuff Tear (2023)'], reason: 'Rotator cuff tear MRI consultation', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1024', name: 'Fiona Gallagher', email: 'fgallagher@example.com', phone: '+1 555-0324', dob: '1998-05-04', gender: 'Female', bloodGroup: 'A-', address: '211 South End Ave, Boston MA 02118', history: ['Lateral Malleolus Ankle Fracture Post-Op (2024)'], reason: 'Ankle fracture cast removal & X-ray check', status: 'pending', type: 'online' }
    ]
  },
  // Doc 5 - Dermatology
  {
    docId: 'doc-5',
    docName: 'Dr. Rajesh Kumar',
    patients: [
      { id: 'pat-1025', name: 'Gabriel Macht', email: 'gmacht@example.com', phone: '+1 555-0325', dob: '1987-01-22', gender: 'Male', bloodGroup: 'O+', address: '77 Pearson Ave, Boston MA 02116', history: ['Moderate Plaque Psoriasis (2021)'], reason: 'Psoriasis biologics therapy evaluation', status: 'completed', type: 'online' },
      { id: 'pat-1026', name: 'Isabela Moner', email: 'imoner@example.com', phone: '+1 555-0326', dob: '2004-07-10', gender: 'Female', bloodGroup: 'A+', address: '15 Newbury St, Boston MA 02116', history: ['Severe Nodulocystic Acne (2023)'], reason: 'Cystic acne isotretinoin checkup', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1027', name: 'Lucas Davenport', email: 'ldavenport@example.com', phone: '+1 555-0327', dob: '1991-04-18', gender: 'Male', bloodGroup: 'B+', address: '302 Charles St, Boston MA 02114', history: ['Atopic Eczema (2020)'], reason: 'Eczema skin barrier ointment review', status: 'pending', type: 'online' },
      { id: 'pat-1028', name: 'Mia Wallace', email: 'mwallace@example.com', phone: '+1 555-0328', dob: '1993-10-09', gender: 'Female', bloodGroup: 'O-', address: '99 Pulp St, Boston MA 02111', history: ['Facial Basal Cell Carcinoma Excision (2024)'], reason: 'Facial basal cell carcinoma post-op clearance', status: 'completed', type: 'walk-in' },
      { id: 'pat-1029', name: 'Oliver Queen', email: 'oqueen@example.com', phone: '+1 555-0329', dob: '1989-08-01', gender: 'Male', bloodGroup: 'AB+', address: '10 Star City Way, Boston MA 02210', history: ['Actinic Keratosis (2022)'], reason: 'Actinic keratosis liquid nitrogen checkup', status: 'accepted', type: 'online' },
      { id: 'pat-1030', name: 'Penelope Cruz', email: 'pcruz@example.com', phone: '+1 555-0330', dob: '1985-04-28', gender: 'Female', bloodGroup: 'A-', address: '66 Sunset Blvd, Boston MA 02115', history: ['Alopecia Areata (2023)'], reason: 'Alopecia scalp steroid injection follow-up', status: 'pending', type: 'walk-in' }
    ]
  },
  // Doc 6 - Gynecology & Obstetrics
  {
    docId: 'doc-6',
    docName: 'Dr. Sophia Chen',
    patients: [
      { id: 'pat-1031', name: 'Emma Watson', email: 'ewatson@example.com', phone: '+1 555-0331', dob: '1999-04-15', gender: 'Female', bloodGroup: 'O+', address: '12 Granger Way, Boston MA 02115', history: ['Polycystic Ovary Syndrome (PCOS)', 'Endometriosis Stage II (2022)'], reason: 'PCOS hormonal profile & pelvic ultrasound', status: 'completed', type: 'online' },
      { id: 'pat-1032', name: 'Rachel Green', email: 'rgreen@example.com', phone: '+1 555-0332', dob: '1994-05-05', gender: 'Female', bloodGroup: 'A+', address: '90 Central Perk St, Boston MA 02116', history: ['First Trimester Primigravida (11 weeks)'], reason: '11-week prenatal ultrasound checkup', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1033', name: 'Jessica Chastain', email: 'jchastain@example.com', phone: '+1 555-0333', dob: '1988-03-24', gender: 'Female', bloodGroup: 'B+', address: '45 Interstellar Ave, Boston MA 02215', history: ['Symptomatic Uterine Leiomyoma (2023)'], reason: 'Uterine fibroid size monitoring', status: 'pending', type: 'online' },
      { id: 'pat-1034', name: 'Amanda Seyfried', email: 'aseyfried@example.com', phone: '+1 555-0334', dob: '1996-12-03', gender: 'Female', bloodGroup: 'O-', address: '11 Mamma Mia Way, Boston MA 02118', history: ['Second Trimester Gestational Diabetes (2024)'], reason: 'Gestational diabetes glucose log review', status: 'completed', type: 'walk-in' },
      { id: 'pat-1035', name: 'Charlotte York', email: 'cyork@example.com', phone: '+1 555-0335', dob: '1990-09-12', gender: 'Female', bloodGroup: 'AB+', address: '80 Park Ave, Boston MA 02116', history: ['Secondary Infertility Evaluation'], reason: 'Infertility workup & follicle scan', status: 'accepted', type: 'online' },
      { id: 'pat-1036', name: 'Grace Hopper', email: 'ghopper@example.com', phone: '+1 555-0336', dob: '1964-12-09', gender: 'Female', bloodGroup: 'A-', address: '101 Code Way, Boston MA 02110', history: ['Postmenopausal Osteopenia (2021)'], reason: 'Postmenopausal wellness & bone density check', status: 'pending', type: 'walk-in' }
    ]
  },
  // Doc 7 - Oncology
  {
    docId: 'doc-7',
    docName: 'Dr. David Miller',
    patients: [
      { id: 'pat-1037', name: 'Walter White', email: 'wwhite@example.com', phone: '+1 555-0337', dob: '1973-09-07', gender: 'Male', bloodGroup: 'O+', address: '308 Negra Arroyo, Boston MA 02118', history: ['Non-Small Cell Lung Adenocarcinoma (2023)'], reason: 'Lung adenocarcinoma chemotherapy cycle 3 review', status: 'completed', type: 'walk-in' },
      { id: 'pat-1038', name: 'Diane Keaton', email: 'dkeaton@example.com', phone: '+1 555-0338', dob: '1961-01-05', gender: 'Female', bloodGroup: 'A+', address: '77 Hall Ave, Boston MA 02116', history: ['Invasive Ductal Carcinoma Breast (2022)'], reason: 'Breast cancer post-lumpectomy radiation plan', status: 'accepted', type: 'online' },
      { id: 'pat-1039', name: 'Charles Xavier', email: 'cxavier@example.com', phone: '+1 555-0339', dob: '1966-07-13', gender: 'Male', bloodGroup: 'B+', address: '1400 Westchester, Boston MA 02115', history: ['Prostate Adenocarcinoma (Gleason 7) (2024)'], reason: 'Prostate PSA marker & androgen therapy', status: 'pending', type: 'walk-in' },
      { id: 'pat-1040', name: 'Evelyn Reed', email: 'ereed@example.com', phone: '+1 555-0340', dob: '1969-03-29', gender: 'Female', bloodGroup: 'O-', address: '55 Elmwood, Boston MA 02138', history: ['Colorectal Adenocarcinoma (2023)'], reason: 'Colorectal post-hemicolectomy oncology scan', status: 'completed', type: 'online' },
      { id: 'pat-1041', name: 'Frank Underwood', email: 'funderwood@example.com', phone: '+1 555-0341', dob: '1972-10-14', gender: 'Male', bloodGroup: 'AB-', address: '1600 Penn St, Boston MA 02108', history: ['Classical Hodgkin Lymphoma (Remission)'], reason: 'Hodgkin lymphoma 6-month remission check', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1042', name: 'Gloria Delgado', email: 'gdelgado@example.com', phone: '+1 555-0342', dob: '1981-05-10', gender: 'Female', bloodGroup: 'A-', address: '22 Modern Way, Boston MA 02115', history: ['Cutaneous Malignant Melanoma (2023)'], reason: 'Melanoma sentinel node biopsy results', status: 'pending', type: 'online' }
    ]
  },
  // Doc 8 - Psychiatry
  {
    docId: 'doc-8',
    docName: 'Dr. Priya Sharma',
    patients: [
      { id: 'pat-1043', name: 'Bruce Wayne', email: 'bwayne@example.com', phone: '+1 555-0343', dob: '1985-02-19', gender: 'Male', bloodGroup: 'O+', address: '100 Manor Hill, Boston MA 02116', history: ['Major Depressive Disorder (2021)', 'Post-Traumatic Stress Disorder'], reason: 'PTSD cognitive behavioral therapy check', status: 'completed', type: 'online' },
      { id: 'pat-1044', name: 'Natasha Romanoff', email: 'nromanoff@example.com', phone: '+1 555-0344', dob: '1993-11-22', gender: 'Female', bloodGroup: 'A+', address: '7 Widow St, Boston MA 02110', history: ['Generalized Anxiety Disorder (2022)'], reason: 'Generalized anxiety disorder SSRI review', status: 'accepted', type: 'online' },
      { id: 'pat-1045', name: 'Tony Stark', email: 'tstark@example.com', phone: '+1 555-0345', dob: '1981-05-29', gender: 'Male', bloodGroup: 'B+', address: '10880 Malibu, Boston MA 02215', history: ['Panic Disorder with Agoraphobia', 'Insomnia'], reason: 'Panic disorder & insomnia sleep hygiene check', status: 'pending', type: 'walk-in' },
      { id: 'pat-1046', name: 'Wanda Maximoff', email: 'wmaximoff@example.com', phone: '+1 555-0346', dob: '1998-02-10', gender: 'Female', bloodGroup: 'O-', address: '12 Westview, Boston MA 02138', history: ['Bipolar II Disorder (2023)'], reason: 'Bipolar II mood stabilizer mood log check', status: 'completed', type: 'online' },
      { id: 'pat-1047', name: 'Peter Parker', email: 'pparker@example.com', phone: '+1 555-0347', dob: '2005-08-10', gender: 'Male', bloodGroup: 'AB+', address: '20 Ingram St, Boston MA 02134', history: ['Adult ADHD Combined Type (2022)'], reason: 'Adult ADHD stimulant medication check', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1048', name: 'Jane Foster', email: 'jfoster@example.com', phone: '+1 555-0348', dob: '1991-06-01', gender: 'Female', bloodGroup: 'A-', address: '9 Asgard Rd, Boston MA 02139', history: ['Adjustment Disorder with Anxious Mood'], reason: 'Adjustment disorder stress management follow-up', status: 'pending', type: 'online' }
    ]
  },
  // Doc 9 - General Surgery
  {
    docId: 'doc-9',
    docName: 'Dr. Robert Taylor',
    patients: [
      { id: 'pat-1049', name: 'Gregory House', email: 'ghouse@example.com', phone: '+1 555-0349', dob: '1976-06-11', gender: 'Male', bloodGroup: 'O+', address: '221 Princeton, Boston MA 02118', history: ['Laparoscopic Cholecystectomy Post-Op (2024)'], reason: 'Cholecystectomy post-op wound examination', status: 'completed', type: 'walk-in' },
      { id: 'pat-1050', name: 'Irene Adler', email: 'iadler@example.com', phone: '+1 555-0350', dob: '1990-03-08', gender: 'Female', bloodGroup: 'A+', address: '221B Baker St, Boston MA 02116', history: ['Right Inguinal Hernia Mesh Repair (2023)'], reason: 'Inguinal hernia mesh post-op checkup', status: 'accepted', type: 'online' },
      { id: 'pat-1051', name: 'Jack Sparrow', email: 'jsparrow@example.com', phone: '+1 555-0351', dob: '1982-08-13', gender: 'Male', bloodGroup: 'B+', address: '1 Pearl Harbor, Boston MA 02210', history: ['Acute Gangrenous Appendicitis Surgery (2024)'], reason: 'Appendectomy post-op drain & diet progression', status: 'pending', type: 'walk-in' },
      { id: 'pat-1052', name: 'Katherine Johnson', email: 'kjohnson@example.com', phone: '+1 555-0352', dob: '1963-08-26', gender: 'Female', bloodGroup: 'O-', address: '300 NASA Way, Boston MA 02110', history: ['Total Thyroidectomy for Multinodular Goiter'], reason: 'Total thyroidectomy calcium level check', status: 'completed', type: 'online' },
      { id: 'pat-1053', name: 'Logan Wolverine', email: 'lwolverine@example.com', phone: '+1 555-0353', dob: '1977-10-25', gender: 'Male', bloodGroup: 'AB-', address: '99 Weapon X, Boston MA 02138', history: ['Small Bowel Resection Post-Trauma (2023)'], reason: 'Bowel resection surgical site checkup', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1054', name: 'Mary Jane', email: 'mjane@example.com', phone: '+1 555-0354', dob: '2000-01-20', gender: 'Female', bloodGroup: 'A-', address: '88 Queens Blvd, Boston MA 02134', history: ['Gallstone Pancreatitis S/P ERCP (2024)'], reason: 'Pancreatitis recovery ERCP follow-up', status: 'pending', type: 'online' }
    ]
  },
  // Doc 10 - Ophthalmology
  {
    docId: 'doc-10',
    docName: 'Dr. Emily White',
    patients: [
      { id: 'pat-1055', name: 'James Bond', email: 'jbond@example.com', phone: '+1 555-0355', dob: '1979-11-11', gender: 'Male', bloodGroup: 'O+', address: '007 MI6 Way, Boston MA 02108', history: ['Bilateral Cataract Phacoemulsification (2024)'], reason: 'Cataract post-op visual acuity check', status: 'completed', type: 'online' },
      { id: 'pat-1056', name: 'Laura Croft', email: 'lcroft@example.com', phone: '+1 555-0356', dob: '1994-02-14', gender: 'Female', bloodGroup: 'A+', address: '1 Croft Manor, Boston MA 02116', history: ['Primary Open-Angle Glaucoma (2022)'], reason: 'Glaucoma intraocular pressure measurement', status: 'accepted', type: 'walk-in' },
      { id: 'pat-1057', name: 'Michael Scott', email: 'mscott@example.com', phone: '+1 555-0357', dob: '1978-03-15', gender: 'Male', bloodGroup: 'B+', address: '1725 Slough Ave, Boston MA 02138', history: ['Non-Proliferative Diabetic Retinopathy (2023)'], reason: 'Diabetic retinopathy fundus photography review', status: 'pending', type: 'online' },
      { id: 'pat-1058', name: 'Nina Dobrev', email: 'ndobrev@example.com', phone: '+1 555-0358', dob: '1997-01-09', gender: 'Female', bloodGroup: 'O-', address: '33 Mystic Falls, Boston MA 02115', history: ['Keratoconus S/P Corneal Cross-linking'], reason: 'Corneal cross-linking topography scan', status: 'completed', type: 'walk-in' },
      { id: 'pat-1059', name: 'Oscar Isaac', email: 'oisaac@example.com', phone: '+1 555-0359', dob: '1983-03-09', gender: 'Male', bloodGroup: 'AB+', address: '44 Moon Knight St, Boston MA 02215', history: ['Dry Age-Related Macular Degeneration (2022)'], reason: 'Macular degeneration OCT retinal scan', status: 'accepted', type: 'online' },
      { id: 'pat-1060', name: 'Paige Matthews', email: 'pmatthews@example.com', phone: '+1 555-0360', dob: '1995-10-31', gender: 'Female', bloodGroup: 'A-', address: '77 Halliwell Manor, Boston MA 02110', history: ['Severe Evaporative Dry Eye Syndrome (2023)'], reason: 'Dry eye tear film break-up time check', status: 'pending', type: 'walk-in' }
    ]
  }
];

// Existing db.json structure read
const dbPath = path.join(__dirname, '..', 'db.json');
let existingDb = {};
if (fs.existsSync(dbPath)) {
  existingDb = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
}

const allPatients = [];
const allAppointments = [];
const allPrescriptions = [];
const allLabReports = [];

let aptCounter = 1;
let rxCounter = 1;
let labCounter = 1;

patientDataByDoc.forEach((group, docIdx) => {
  group.patients.forEach((p, pIdx) => {
    allPatients.push({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      dob: p.dob,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      address: p.address,
      qrCodeData: `MEDISYNC-${p.id.toUpperCase()}`,
      medicalHistory: p.history,
      reminders: [
        { id: `rem-${p.id}-1`, medicineName: 'Prescribed Medication', dosage: '1 Dose', time: '09:00 AM', frequency: 'Daily', isActive: true }
      ]
    });

    const aptId = `apt-${aptCounter++}`;
    const dateDay = (10 + (pIdx % 15)).toString().padStart(2, '0');
    const dateTime = `2026-07-${dateDay}T10:00`;

    allAppointments.push({
      id: aptId,
      patientId: p.id,
      patientName: p.name,
      doctorId: group.docId,
      doctorName: group.docName,
      dateTime: dateTime,
      status: p.status,
      reason: p.reason,
      type: p.type,
      queueNumber: pIdx + 1
    });

    if (p.status === 'completed' || p.status === 'accepted') {
      allPrescriptions.push({
        id: `rx-${rxCounter++}`,
        appointmentId: aptId,
        patientId: p.id,
        patientName: p.name,
        doctorId: group.docId,
        doctorName: group.docName,
        date: `2026-07-${dateDay}`,
        diagnosis: p.reason,
        medicines: [
          { name: 'Clinical Standard Formulation', dosage: '1 Tablet', frequency: 'Daily', duration: '30 days', status: 'dispensed' }
        ],
        notes: `Follow up in 4 weeks with ${group.docName}.`
      });

      allLabReports.push({
        id: `lab-${labCounter++}`,
        patientId: p.id,
        patientName: p.name,
        testName: `Diagnostic Panel for ${p.name.split(' ')[1]}`,
        requestedBy: group.docName,
        testDate: `2026-07-${dateDay}`,
        status: p.status === 'completed' ? 'completed' : 'pending',
        result: p.status === 'completed' ? 'Vitals and diagnostic parameters within target range.' : '',
        notes: `Specialty diagnostic requested by ${group.docName}.`,
        fileUrl: '',
        uploadedBy: 'Dr. Stephen Higgins'
      });
    }
  });
});

existingDb.patients = allPatients;
existingDb.appointments = allAppointments;
existingDb.prescriptions = allPrescriptions;
existingDb.labReports = allLabReports;

fs.writeFileSync(dbPath, JSON.stringify(existingDb, null, 2), 'utf-8');
console.log(`Successfully updated db.json with ${allPatients.length} patients and ${allAppointments.length} appointments across 10 doctors!`);
