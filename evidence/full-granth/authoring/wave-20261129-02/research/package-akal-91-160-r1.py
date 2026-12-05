"""Package factual R1 author response and complete before/after review pack.

No authoring or source mutation. Validation and rendering happen in the separate
R1 scripts; initial research, validation and review records are preserved.
"""
from pathlib import Path
import json, hashlib, datetime, subprocess, copy
B=Path(__file__).resolve().parent.parent
sha=lambda data:hashlib.sha256(data).hexdigest()
utc=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
change_record=json.loads((B/'research/dasam-akal-ustat-91-160-r1-changes.json').read_text())
changes=change_record['changes']
source_record=json.loads((B/'research/dasam-akal-ustat-91-160-r1-source-reinspection.json').read_text())
findings=[]
def finding(label,status,source_refs,rationale):
    selected=[i for i,c in enumerate(changes) if label in c['findings']]
    findings.append({'id':label,'status':status,'sourceRefs':source_refs,'rationale':rationale,
                     'changeIndices':selected,'changedPointers':[changes[i]['unitId']+changes[i]['pointer'] for i in selected]})

finding('M1','ACCEPTED_CORRECTED',['Harbans PDF108, printed103, Chhand155 stanza and arth','Sardara PDF34, printed64, Chhand155 stanza, padarth and arth'],
 'Direct rereading confirms ਗੰਜਨ in both prints and destruction in both running explanations. The prior Harbans ਰੰਜਨ claim was an author visual-reading error, not a true witnessed variant. It is withdrawn from Deep and the word note in both languages. The learner prose now reports the actual agreement; the error history remains in the initial manuscript git object, Claude report and this response.')
finding('M2','ACCEPTED_CORRECTED',['Harbans PDF102, printed97, Chhand141','Harbans PDF106, printed101, Chhand149','Sardara PDF32 printed60–61 and PDF33 printed62'],
 'At141 Harbans gives youths/warriors, not his celestial-class gloss from149. Sardara gives joining/assembling at both loci, without a separate bowing sense. All three affected bilingual pairs (141 Detailed,149 Detailed,141 word note) distinguish the two local Harbans meanings and remove invented bowing.')
finding('M3','ACCEPTED_CORRECTED',['Harbans PDF110, printed105, Chhand159 and starred footnote','Sardara PDF34, printed65, Chhand159'],
 'Both witnesses print a ਭਜ reading: Harbans ਭਜਿ and Sardara ਭਜ. Harbans footnote cites ਜਪ without the sihari and says ਭਜਿ fits ਤਜਿ. The prior claim that the footnote explicitly supplies rhyme as the reason is removed. Pinned ਜਪਿ remains immutable and the combined witness difference remains for qualified review.')
finding('M4','ACCEPTED_CORRECTED_WITH_QUALIFIED_HOLD',['Harbans PDF105, printed100, Chhand147','Sardara PDF33, printed62, Chhand147'],
 'All three terminal witness forms are now named: pinned ਨਗੰ, Harbans ਨਰੰ (people), Sardara ਨਗੀ (fashioned/created). The draft’s association of pinned ਨਗੰ with the neighboring mountain series is explicitly provisional and author-contextual; neither consulted source directly glosses the exact pinned noun that way. No claim of a resolved lexical or textual question is made.')
finding('M5','ACCEPTED_CORRECTED',['Harbans PDF80/81, printed75/76, Chhands91/94','Sardara PDF25/26, printed47/48'],
 'Both local commentaries explain ਦ੍ਵੈਖੰ/ਅਦ੍ਵੈਖੰ through duality. Detailed91 and Simple/Detailed94 now follow that local reading in both languages. Envy senses at other loci are not carried into these passages. No source row was changed.')
finding('M6','ACCEPTED_CORRECTED',['Harbans PDF96, printed91, Chhand126','Sardara PDF30, printed57, Chhand126'],
 'The image/statue claim matches neither page and is removed. Both sources use capital/stock vocabulary; Harbans retains negation while Sardara affirms infinite capital of form. Detailed and Deep name this grammatical difference rather than collapsing them.')
finding('M7','ACCEPTED_CORRECTED',['Harbans PDF86, printed81, Chhand103','Sardara PDF27, printed51, Chhand103'],
 'Harbans has ਕਥਨੀ, utterance, not ਕਰਨੀ, action. The bilingual Detailed pair is corrected. Sardara’s unspeakable splendour reading remains separately attributed.')

variants={
 'V1':(['Harbans PDF80 heading','Sardara PDF25 printed47 heading'], 'The three heading forms are now recorded in heading Deep: pinned ਭੁਜੰਗ ਪ੍ਰਯਾਤ ਛੰਦ; Harbans ਭੁਜੰਗ ਪ੍ਰਜਾਤ ਛੰਦ; Sardara ਪ੍ਰਜਾਤ ਛੰਦ. The metrical designation taught above follows the pinned original; no unverified metrical count is added.'),
 'V2':(['Harbans PDF92, printed87, Chhand116','Sardara PDF29, printed54, Chhand116'], 'Pinned/Sardara ਰਾਜ ਬਿਦਿਆ statecraft is distinguished from Harbans ਰਾਗ ਬਿਦਿਆ musical learning. The statecraft reading is supported and retained, with its actual source attribution.'),
 'V3':(['Harbans PDF98, printed93, Chhand130','Sardara PDF31, printed58, Chhand130'], 'Pinned/Sardara ਕੋਕ is separated from Harbans printed ਕੋਟਿ and his general arth about people, poetry and Katebs. The specific Koka-shastra reading is attributed to Sardara.'),
 'V4':(['Harbans PDF101, printed96, Chhand139','Sardara PDF32, printed60, Chhand139'], 'Both prints have ਜਪਤ ਜੋਗ against pinned ਕਰਤ ਜੋਗ. The difference is explicit in Deep; the original is unchanged.'),
 'V5':(['Harbans PDF103–104, printed98–99, Chhand144','Sardara PDF32, printed61, Chhand144'], 'Sardara prints ਭੁਜੰਗ and explains absence of a trace in the enjoyment clause. This is shown beside the provisional fear reading from Harbans running arth for pinned ਭੁਯੰ. No unsupported consensus is asserted.'),
 'V6':(['Harbans PDF107, printed102, Chhand152','Sardara PDF33, printed63, Chhand152'], 'Both consulted prints have ਦਿਨੀਸਰ, glossed sun; pinned ਦਿਨੀ ਸਹਿ is retained. The use of the commentaries’ sun reading is explicitly provisional and the textual difference is displayed.'),
 'V7':(['Harbans PDF104–105 for146 and PDF108 for154','Sardara PDF33–34 for146/154'], 'The 146 ਦਿਸ ਚਾਰ/ਦਸ ਚਾਰ difference is compared with154 pinned ਚਤ੍ਰ ਦਿਸ/printed ਚਤੁਰਦਿਸ. Both running arths at154 give fourteen worlds without a separate lexical padarth for that expression. The directional appearance and numerical interpretation remain qualified questions, not a model-settled correction.'),
 'V8':(['Harbans PDF110–111, Chhand160 and starred footnote','Sardara PDF34, printed65, Chhand160','Harbans PDF109 and Sardara PDF34 for156'], 'Pinned ਬ੍ਰਤੀ, Sardara ਬ੍ਰਿਤੀ and Harbans reported older-copy ਬ੍ਰਿਤੀ are recorded. The older-copy claim is mediated through Harbans, not independently collated. The156 ਬ੍ਰਿਤੰ word note no longer treats spelling alone as proof of the semantic distinction.'),
 'V9':(['Harbans PDF95, printed90, Chhand123 in-arth parenthesis'], 'The reported Shabadarth Dasam Granth ਵਿਤ variant is named as mediated testimony through Harbans. His note cites the replaced word as ਪੁਤ; it is not falsely identified as the exact spelling of his printed verse. The third edition itself was not inspected. Pinned ਪੁਤ੍ਰ remains.'),
 'V10':(['Harbans PDF84, printed79, Chhand99','Sardara PDF26–27, printed49–50, Chhand99'], 'Sardara ਅਛੋਭੰ is distinguished from pinned ਨ ਚੋਭੰ. His padarth pain/prick wording and his running arth’s envy-free wording are both recorded. Harbans explicit envy reading stays attributed rather than importing one gloss into the other source.'),
 'V11':(['Harbans PDF99, printed94, Chhand134','Sardara PDF31, printed59, Chhand134'], 'Pinned ਪਾਯਤ ਨ ਪਾਰ is shown beside Sardara ਪਾਇ ਤਨਿ ਪਾਰ and the local slight/momentary gloss of ਤਨਿ. The pinned negative is unchanged and the textual question remains open.')
}
for label,(refs,rationale) in variants.items():finding(label,'ACCEPTED_RECORDED_ORIGINAL_UNCHANGED',refs,rationale)

finding('A1','PARTIALLY_ACCEPTED_REVIEWER_GENERALIZATION_REJECTED',
 ['Harbans PDF80–81 (92),83–84 (98),84 (99),85 (101),86–87 (104/105),88–89 (109),95 (123/124)','Sardara PDF25–28 and30, corresponding local stanzas and arths'],
 'Claude overstates that both sources give grasp at92/98: Harbans explicitly has ਗੇਹੰ-ਘਰ at92 PDF80 and98 PDF83. Harbans house readings remain, now attributed beside Sardara grasp/attachment. At101 both do give grasp; its prior house rendering is corrected. At99 Sardara arth denies attachment while Harbans gives house; at104 the same house/grasp difference is named. 105 has no ਗੇਹੰ and no house rendering, so that allegation is not adopted. At109 Sardara’s receiver-of-love reading is added beside Harbans home-love. Source reinspection also found the same missing distinction at123 and an unsupported house reading at124:123 now names Harbans house/Sardara grasp;124 follows both running arths through attachment and grasp. No global word substitution was used.')
finding('A2','ACCEPTED_CORRECTED',['Harbans PDF86–87, Chhand104','Sardara PDF27, Chhand104'],
 'The sole-governance reading of ਏਕ ਤੰਤ੍ਰੇ is attributed to Sardara Singh; Harbans causal-source reading is named as the local alternative. Both share minister for ਮੰਤ੍ਰੇ.')
finding('A3','ACCEPTED_CLARIFIED_WITH_QUALIFIED_HOLD',['Harbans PDF85 (101),PDF102–103 (142)','Sardara PDF27 (101)'],
 'The brief Harbans ਪਾਲਣ ਤੋਂ ਰਹਿਤ gloss does not itself specify active/passive direction. Independence from another’s nurture is now explicitly this lesson’s contextual interpretation, not a verbatim source disambiguation. Sardara’s limitation-free reading at101 is added. The selected direction remains qualified-review material.')
finding('A4','ACCEPTED_CORRECTED',['Harbans PDF83–84, Chhand98','Sardara PDF26, Chhand98'],
 'Harbans destruction and Sardara pure-principles readings of ਪ੍ਰਮਾਥੇ are now named, alongside their already known ਅਮੰਡੇ distinction. They are not merged.')
finding('A5','ACCEPTED_REPORTED_WITH_QUALIFIED_HOLD',['Harbans PDF91, Chhand114','Sardara PDF29, Chhand114'],
 'Harbans convert gloss is reported as his interpretation; Sardara Muslim and authentic/firm reading supports the overview. The author does not assert ancestry for every sheikh. Reporting register remains for qualified editorial and Gurbani review.')
finding('A6','ACCEPTED_REPORTED_WITH_QUALIFIED_HOLD',['Harbans PDF92–93, Chhand118','Sardara PDF29, Chhand118'],
 'The previous unsupported general definition is replaced by actual named source descriptions. Harbans pejorative impurity/wildness language and Sardara padarth’s specific Arabic/Persian list are distinguished; Sardara running arth’s impurity wording is also reported. The author explicitly declines to adopt this as a present-day judgment of speakers or languages. Qualified terminology review remains required.')
finding('A7','ACCEPTED_CLARIFIED',['Harbans PDF97, Chhand128','Sardara PDF30 (128) and32 (139)','Harbans PDF109–110 and Sardara PDF34 for158 context'],
 'The explicit traditional Puranic figure, one Brahma day of4,320,000,000 years, is now reported in128 and139, with129/158 cross-references. This is source-reported cosmology rather than a modern scientific or historical dating claim. TKA receives a precisely scoped inspected Harbans97 source record for the158 cross-reference.')
finding('A8','ACCEPTED_CLARIFIED',['Harbans PDF89 (110),91 (115)','Sardara PDF28 (110),29 (115)'],
 'Both prints have ਹਰਤਾ, but Harbans arth at110 reads disease-free, whereas at115 it reads disease removal. The two loci are now distinguished in110 Deep and the word note. The stronger local support for pinned ਰਹਿਤਾ at110 is retained.')
finding('A9','ACCEPTED_REPORTED',['Harbans PDF103 padarth and104 arth, Chhand144','Sardara PDF32, Chhand144'],
 'The draft’s selected Harbans running-arth reading is named. His own padarth’s fear/distress senses for ਛੇਦ/ਛਯੰ and Sardara shadow/effect are reported separately. The author does not assert one agreed cutting/decay glossary.')
finding('A10','ACCEPTED_REPORTED',['Harbans PDF104, Chhand145','Sardara PDF32–33, Chhand145'],
 'The selected Sardara no-fault-counted-against-the-One construction is named, and Harbans alternative with the One as subject not reckoning others’ faults is shown. The grammatical actor difference remains visible.')
finding('A11','ACCEPTED_REPORTED',['Harbans PDF107, Chhand152','Sardara PDF33, Chhand152'],
 'Harbans fasts and Sardara days/lunar-tithis readings are both named. The Deep argument about religious time is restricted to the Harbans reading rather than falsely treated as shared.')
finding('A12','ACCEPTED_CORRECTED',['Harbans PDF109, Chhand156','Sardara PDF34, Chhand156'],
 'Simple, Detailed and the ਬ੍ਰਿਤੰ word note now use unbroken rather than unconquerable, matching the local ਅਖੰਡ/ਅਟੁੱਟ sense. This does not import a different occurrence’s possible conquest sense.')
finding('A13','ACCEPTED_ATTRIBUTION_COMPLETED',['Harbans PDF106, Chhand150','Sardara PDF33, Chhand150'],
 'Both sources use the historical ਹੀਜੜੇ gloss, so Detailed and the word note name both. The substantive handling remains: no single modern identity equivalence, dignity retained, exact terminology reserved for qualified review.')
finding('A14','ACCEPTED_CLARIFIED',['Harbans PDF98, Chhand131','Sardara PDF31, Chhand131'],
 'Sardara explicitly gives milk. Harbans running arth instead places subsistence on greens/leaves and does not supply a milk gloss. The author now reports the construction rather than calling it a compressed list; it does not falsely claim that Harbans gives an explicit separate padarth saying ਪੈ=on.')
finding('A15','ACCEPTED_ATTRIBUTION_ADDED',['Harbans PDF99, Chhand134','Sardara PDF31, Chhand134'],
 'Caught in delusion is explicitly attached to Sardara’s running arth, and Harbans absence of that qualification is stated. The word is preserved without claiming the same wording in both.')
finding('A16','ACCEPTED_DETAIL_COMPLETED',['Harbans PDF87 (106),93 (118),100 (136),101 (138)','Sardara PDF28 (109),29 (118),31 (136),32 (138)'],
 'Detailed now includes Harbans bee at106; Sardara instrumentalists/singers/horse-faced court dancers at109; Harbans argh list at136; Harbans five-fire specificity at138; and Harbans astrologer association for the obscure-story image at118. Each addition names its source; historical practices are described without prescribing them.')
finding('A17','ACCEPTED_ATTRIBUTIONS_REFINED',['Harbans PDF88 (107),93–94 (120),101–102 (140),102 (141),104 (146),109 (157)','Sardara PDF28–29,32–34, corresponding loci'],
 'Removed unsupported substitute angana at107; named actual woman glosses. Restricted underworld-ruler detail at141 to Sardara. Included Sardara wondrous arth at120. At157 identified the Veda/Kateb adherents as the local-commentary subject. At146 changed footnote to a bracket within padarth reporting other interpreters. At140 distinguished Harbans literal hand gloss from Sardara clause-level control interpretation.')
finding('O1','OPTIONAL_BOUNDED_ADOPTED',['Pinned Chhand146 and existing named variant evidence'],
 'Removed apparatus from Simple146 and included four directions naturally in the overview; detailed textual comparison remains in Detailed/Deep. No general style cycle was undertaken.')
finding('O2','OPTIONAL_BOUNDED_ADOPTED',['Pinned N7MY; Harbans PDF92; Sardara PDF29'],
 'Changed the word-note headword from the substring ਪਿੰਗੁਲ to the exact complete pinned ਪਿੰਗੁਲਾ. Original text is unchanged.')
finding('O3','NO_CHANGE_INTENTIONAL',['Pinned rows672V at140 andGJ90 at158'],
 'The two ਪਾਨ notes have distinct exact row anchors and local explanations. They remain separate because the source group and locus matter. The140 attribution is refined underA17.')

qualified=[
 {'id':'Q1','topic':'101 ਭਾਇਅੰ and redistributed body/fear clauses','status':'PENDING','disposition':'The provisional fear choice and the full pinned-versus-print line-order difference remain visible. Model agreement does not settle the pinned wording.'},
 {'id':'Q2','topic':'146 /154 directional and fourteen-world expressions','status':'PENDING','disposition':'Both loci are now cross-referenced; no normalization or numerical/textual reconciliation is asserted.'},
 {'id':'Q3','topic':'159 ਜਪਿ/ਭਜਿ/ਭਜ and160 ਬ੍ਰਤੀ/ਬ੍ਰਿਤੀ','status':'PENDING','disposition':'All inspected print forms and the mediated footnotes are named. Pinned original remains immutable.'},
 {'id':'Q4','topic':'114 ਸੇਖੰ source disagreement and reporting register','status':'PENDING','disposition':'Both actual glosses are reported; ancestry is not generalized.'},
 {'id':'Q5','topic':'118 ਮਲੇਛ and150 ਨਿਪੁੰਸਕ historical terminology','status':'PENDING','disposition':'Actual source language is reported with attribution, without adopting pejorative worth judgments or a single modern identity equivalence.'},
 {'id':'Q6','topic':'Punjabi idiom, orthography, technical register and teaching voice','status':'PENDING','disposition':'EN/PA semantic correspondence is authored and structurally checked; qualified Punjabi review remains necessary.'},
 {'id':'Q7','topic':'147 pinned ਨਗੰ','status':'PENDING','disposition':'Provisional mountain-series association is explicitly author-contextual; Harbans ਨਰੰ and Sardara ਨਗੀ do not directly confirm it.'},
 {'id':'Q8','topic':'101/142 ਅਪਾਲ directional interpretation','status':'PENDING','disposition':'Independence from nurture is a contextual author reading of a brief ambiguous gloss; Sardara101 limitation reading is visible.'},
 {'id':'Q9','topic':'144 ਭੁਯੰ/ਭੁਜੰਗ andਛੇਦ/ਛਯੰ;152 ਦਿਨੀ ਸਹਿ/ਦਿਨੀਸਰ','status':'PENDING','disposition':'Selected provisional readings and differing local sources are named; the model author does not certify a corrected scripture text.'}
]

validation=json.loads((B/'review/dasam-akal-ustat-91-160-r1-validation.json').read_text())
parity=json.loads((B/'review/dasam-akal-ustat-91-160-r1-manuscript-parity.json').read_text())
manuscript=(B/'review/dasam-akal-ustat-91-160.md').read_bytes()
assert sha(manuscript)==parity['sha256']
draft_info=[]
for key in ['LEZ','GAU','TKA']:
    path=B/'drafts/dasam'/f'{key}.json'; raw=path.read_bytes(); d=json.loads(raw)
    normalized=json.dumps(d,ensure_ascii=False,separators=(',',':')).encode()
    match=next(x for x in validation['results'] if x['identity']['unitId']==key)
    assert sha(raw)==match['rawSha256'] and sha(normalized)==match['draftSha256']
    draft_info.append({'unitId':key,'path':str(path.relative_to(B)),'beforeRawSha256':change_record['inputRawSha256'][key],
      'afterRawSha256':sha(raw),'afterNormalizedSha256':sha(normalized),'bytes':len(raw),'structuralValidation':match['status']})

# Independently replay the complete flat baseline diff onto git's initial objects.
replay_results=[]
repo=B.parents[3]
for key in ['LEZ','GAU','TKA']:
    relative=(B/'drafts/dasam'/f'{key}.json').relative_to(repo)
    before_raw=subprocess.check_output(['git','show','8381299079e45205e284187736cf4da96168c982:'+str(relative)],cwd=repo)
    assert sha(before_raw)==change_record['inputRawSha256'][key]
    before=json.loads(before_raw); candidate=copy.deepcopy(before)
    for change in changes:
        if change['unitId']!=key: continue
        bits=change['pointer'].strip('/').split('/'); target=candidate
        for bit in bits[:-1]:target=target[int(bit)] if isinstance(target,list) else target[bit]
        last=int(bits[-1]) if isinstance(target,list) else bits[-1]
        if change['beforeExists']:
            assert target[last]==change['before'],change['pointer']
            target[last]=copy.deepcopy(change['after'])
        elif isinstance(target,list):
            assert last==len(target)
            target.append(copy.deepcopy(change['after']))
        else:
            assert last not in target
            target[last]=copy.deepcopy(change['after'])
    current=json.loads((B/'drafts/dasam'/f'{key}.json').read_text())
    assert candidate==current,'Incomplete or incorrect diff '+key
    for protected in ['identity','original','review','rights','publicationAllowed','status','author']:
        assert before[protected]==current[protected],protected
    normalized=sha(json.dumps(current,ensure_ascii=False,separators=(',',':')).encode())
    text=manuscript.decode()
    start=text.index('## '+key+' — '); end=min([p for p in [text.find('\n## ',start+4)] if p>=0] or [len(text)])
    block=text[start:end]
    assert f'Canonical draft SHA-256: `{normalized}`' in block
    for source in current['sources']:
        declaration=f"- **{source['id']}**: [{source['label']}]({source['url']}). {source['locator']} Inspection: {source['inspection']}"+(f" at {source['inspectedAt']}" if source['inspectedAt'] else '')+'.'
        assert declaration in block,'Source metadata mismatch '+source['id']
    replay_results.append({'unitId':key,'baselineDiffReplaysExactly':True,'protectedFieldsUnchanged':True,'displayedNormalizedHashAndAllSourceMetadataExact':True})

review_path=B/'review/claude-akal-ustat-91-160-result.json'
report={
 'schema':'glp.authoring.claude-review-response.v1','cohort':'Akal Ustat91–160','revision':'R1','author':'ChatGPT','recordedAt':utc(),
 'status':'AUTHOR_CORRECTIONS_READY_FOR_ACTUAL_CLAUDE_RECHECK_NOT_APPROVAL',
 'inputReview':{'path':str(review_path.relative_to(B)),'rawSha256':sha(review_path.read_bytes()),'reviewer':'Actual Claude CLI independent model review','coverageAsReportedByReviewer':'Complete283rows,73sections,289bilingual teaching pairs,50wordnotes,3reflections and42sourceimages; receipt and canonical JSON only partial; no independent hashes.'},
 'scope':{'units':['LEZ','GAU','TKA'],'sourceRows':283,'sections':73,'bilingualTeachingParagraphs':289,'wordNotes':50,'reflections':3,'allTeachingNoteReflectionStrings':684,'changedProseStrings':156,'canonicalDiffFields':len(changes),'findingsWithDispositions':len(findings)},
 'sourceReinspection':source_record,
 'findingDispositions':findings,'qualifiedQuestions':qualified,'canonicalOutputs':draft_info,
 'manuscript':{'path':'review/dasam-akal-ustat-91-160.md','rawSha256':sha(manuscript),'bytes':len(manuscript),'lineCount':len(manuscript.decode().splitlines())},
 'changes':changes,
 'verification':{'strictValidation':validation,'currentManuscriptParity':parity,'independentBaselineDiffReplay':replay_results,
   'initialHistoryPreserved':'Initial receipt, research checkpoint, initial validation/parity and initial render/validate scripts are unchanged; source-bound original objects and identities match the initial8381299 drafts and verified templates.',
   'hashEncodingClarification':'Initial summary supplied normalized hashes; script preflight initially rejected those as raw hashes before any canonical mutation. Raw bytes were then checked against git8381299 and saved initial inputs; guards use those exact raw SHA-256 values. Normalized and raw hashes are separately labelled.'},
 'gates':{'independentEditorial':'PENDING','qualifiedGurbani':'PENDING','qualifiedPunjabi':'PENDING','publicationAllowed':False},
 'limits':['These are author corrections, not actual subsequent Claude clearance.','Semantic fidelity and Punjabi register still require independent and qualified review.','No original source bytes, source identities, permissions, catalog, runtime lesson admission, merge or publication were changed.','The extra Harbans97 reference is scoped to the explicit158-to128 traditional-scale comparison; it is not evidence that unseen sources were inspected.']
}
rp=B/'review/claude-akal-ustat-91-160-r1-author-response.json'
rp.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
pack=['AKAL USTAT91–160 — R1 COMPLETE REVISION PACK','Author ChatGPT; actual independent Claude recheck requested; all formal gates PENDING; publicationAllowed=false.',
 'Original source rows283; sections73; bilingual teaching paragraphs289; notes50; reflections3. Original bytes unchanged.',
 f"Current manuscript SHA-256 {sha(manuscript)}; bytes {len(manuscript)}.",
 f'Author response SHA-256 {sha(rp.read_bytes())}.',
 'This pack includes every canonical baseline-to-R1 change, including metadata and references. Prose changes156; all canonical changed fields'+str(len(changes))+'.',
 'IMPORTANT NON-ADOPTION: Claude A1 overgeneralized Harbans at92/98; direct images explicitly give house there.101 gives grasp.105 has no geham. The corrected lesson keeps per-locus readings.',
 'Read source reinspection and dispositions in the author response, then verify each AFTER against the complete current manuscript and appropriate page images.', '']
for f in findings:pack.extend([f"FINDING {f['id']} — {f['status']}",f['rationale'],'Sources: '+'; '.join(f['sourceRefs']),''])
for i,c in enumerate(changes):
    pack.extend([f"CHANGE {i} | {c['unitId']}{c['pointer']} | {' '.join(c['findings'])}",
      'BEFORE'+(' (not present)' if not c['beforeExists'] else '')+': '+(c['before'] if isinstance(c['before'],str) else json.dumps(c['before'],ensure_ascii=False)),
      'AFTER: '+(c['after'] if isinstance(c['after'],str) else json.dumps(c['after'],ensure_ascii=False)),''])
pack.extend(['QUALIFIED QUESTIONS REMAIN OPEN',json.dumps(qualified,ensure_ascii=False,indent=2),
 'No reviewer may substitute a source form into the pinned original. No approval or publication permission is requested in this model recheck.'])
pp=B/'review/claude-akal-ustat-91-160-r1-revision-pack.txt';pp.write_text('\n'.join(pack)+'\n')
summary={'status':report['status'],'manuscript':report['manuscript'],'response':{'path':str(rp.relative_to(B)),'bytes':rp.stat().st_size,'sha256':sha(rp.read_bytes())},
 'revisionPack':{'path':str(pp.relative_to(B)),'bytes':pp.stat().st_size,'sha256':sha(pp.read_bytes())},'canonicalOutputs':draft_info,'counts':report['scope']}
(B/'review/dasam-akal-ustat-91-160-r1-handoff.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False,indent=2))
