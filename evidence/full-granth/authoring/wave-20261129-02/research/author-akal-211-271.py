"""Explicit bilingual authoring: Akal Ustat 211–271 and closing lines.

Initial assembly only. Immutable originals come from verified intake templates.
The script refuses to overwrite canonical drafts. It neither approves nor publishes.
"""
import json
import hashlib
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
DATA={}
def ch(n,te,tp,se,sp,ae,ap,be,bp,de,dp):
    assert n not in DATA
    DATA[n]={'title':{'en':te,'pa':tp},'simple':{'en':se,'pa':sp},
             'detailed':[{'en':ae,'pa':ap},{'en':be,'pa':bp}],
             'deep':{'en':de,'pa':dp}}

ch(211,'Fierce power and the rescue of the fallen','ਪ੍ਰਚੰਡ ਸ਼ਕਤੀ ਅਤੇ ਡਿੱਗਿਆਂ ਦਾ ਉੱਧਾਰ',
   'The stanza praises a fierce power that breaks oppressive forces, raises the fallen and rescues from hell. Its recurring victory cry names the slayer of Mahishasur, with beautiful matted hair and protection over the earth.',
   'ਛੰਦ ਉਸ ਪ੍ਰਚੰਡ ਸ਼ਕਤੀ ਦੀ ਉਸਤਤ ਕਰਦਾ ਹੈ ਜੋ ਜ਼ਾਲਮ ਬਲਾਂ ਨੂੰ ਤੋੜਦੀ, ਡਿੱਗਿਆਂ ਨੂੰ ਉਠਾਉਂਦੀ ਅਤੇ ਨਰਕ ਤੋਂ ਬਚਾਉਂਦੀ ਹੈ। ਮੁੜਦੀ ਜੈ-ਧੁਨੀ ਮਹਿਖਾਸੁਰ ਨੂੰ ਮਾਰਨ ਵਾਲੀ, ਸੁੰਦਰ ਜਟਾਵਾਂ ਵਾਲੀ ਅਤੇ ਧਰਤੀ ਦੀ ਰੱਖਿਅਕ ਨੂੰ ਸੰਬੋਧਦੀ ਹੈ।',
   'The opening couples punishment of wicked armies with destruction of asuras. The next row names Chhachhrasur, then turns from battle to patit udharan and narak nivaran: the power to defeat is joined to the power to rescue. Its course remains hidden from ordinary understanding.',
   'ਸ਼ੁਰੂ ਵਿੱਚ ਦੁਰਜਨ ਦਲਾਂ ਨੂੰ ਦੰਡ ਅਤੇ ਅਸੁਰਾਂ ਦਾ ਨਾਸ ਇਕੱਠੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਚਛਰਾਸੁਰ ਦਾ ਨਾਂ ਲੈ ਕੇ ਜੰਗ ਤੋਂ ਪਤਿਤ ਉਧਾਰਣ ਅਤੇ ਨਰਕ ਨਿਵਾਰਣ ਵੱਲ ਜਾਂਦੀ ਹੈ: ਹਰਾਉਣ ਦੀ ਸ਼ਕਤੀ ਬਚਾਉਣ ਦੀ ਸ਼ਕਤੀ ਨਾਲ ਜੁੜਦੀ ਹੈ। ਉਸ ਦੀ ਗਤੀ ਆਮ ਸਮਝ ਤੋਂ ਗੁਪਤ ਹੈ।',
   'Imperishability and wholeness stand beside intense radiance and the breaking of the unruly. The refrain calls out victory over Mahishasur. Harbans Singh explains ram kapardan through a beautiful knot of hair and chhatr chhite through protective sovereignty over the earth.',
   'ਅਛੈ ਅਤੇ ਅਖੰਡ ਹੋਣ ਨਾਲ ਪ੍ਰਚੰਡ ਤੇਜ ਅਤੇ ਉਦੰਡ ਨੂੰ ਤੋੜਨਾ ਜੋੜਿਆ ਹੈ। ਟੇਕ ਮਹਿਖਾਸੁਰ ਉੱਤੇ ਜਿੱਤ ਪੁਕਾਰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਰੰਮ ਕਪਰਦਨ ਨੂੰ ਸੁੰਦਰ ਜੂੜੇ ਅਤੇ ਛਤ੍ਰ ਛਿਤੇ ਨੂੰ ਧਰਤੀ ਉੱਤੇ ਰੱਖਿਆਕਾਰੀ ਅਧਿਕਾਰ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'The feminine and martial imagery must remain visible. Harbans Singh reads this sequence through Divine power in Durga/Chandi imagery; his local explanation is the lexical basis used here. Sardara Singh prints 211–230 but expressly withholds their arth while reporting disagreement about their placement. He therefore does not independently confirm these word meanings. The named asura combat belongs to the poem’s mythic imagery; the draft makes no separate historical claim about it.',
   'ਇਸਤ੍ਰੀ-ਰੂਪੀ ਅਤੇ ਜੁੱਧਕ ਬਿੰਬ ਦਿੱਸਦੇ ਰਹਿਣੇ ਚਾਹੀਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਇਸ ਲੜੀ ਨੂੰ ਦੁਰਗਾ/ਚੰਡੀ ਦੇ ਬਿੰਬਾਂ ਵਿੱਚ ਰੱਬੀ ਸ਼ਕਤੀ ਰਾਹੀਂ ਪੜ੍ਹਦੇ ਹਨ; ਇੱਥੇ ਸ਼ਬਦੀ ਆਧਾਰ ਉਨ੍ਹਾਂ ਦਾ ਸਥਾਨਕ ਅਰਥ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ 211–230 ਛਾਪਦੇ ਹਨ, ਪਰ ਸਥਾਨ ਬਾਰੇ ਮਤਭੇਦ ਦੱਸ ਕੇ ਇਨ੍ਹਾਂ ਦੇ ਅਰਥ ਜਾਣ-ਬੁੱਝ ਕੇ ਨਹੀਂ ਦਿੰਦੇ। ਇਸ ਲਈ ਉਹ ਇਨ੍ਹਾਂ ਸ਼ਬਦ-ਅਰਥਾਂ ਦੇ ਵੱਖਰੇ ਸਮਰਥਕ ਨਹੀਂ। ਨਾਂਵਾਲੇ ਅਸੁਰਾਂ ਨਾਲ ਜੰਗ ਕਾਵਿ ਦੇ ਮਿਥਕ ਬਿੰਬ ਹਨ; ਇਹ ਖਰੜਾ ਉਨ੍ਹਾਂ ਦਾ ਵੱਖ ਇਤਿਹਾਸਕ ਦਾਅਵਾ ਨਹੀਂ ਕਰਦਾ।')

ch(212,'Named adversaries, widening rescue','ਨਾਂਵਾਲੇ ਵਿਰੋਧੀ ਅਤੇ ਫੈਲਦਾ ਉੱਧਾਰ',
   'Chand, Mund, Dhum and the buffalo-shaped adversary appear in a roll of defeated asuras. The praise also reaches upward and downward through the realms, joining victory with rescue of those who have fallen.',
   'ਚੰਡ, ਮੁੰਡ, ਧੂਮ ਅਤੇ ਮੱਝ-ਰੂਪੀ ਵਿਰੋਧੀ ਹਾਰੇ ਅਸੁਰਾਂ ਦੀ ਲੜੀ ਵਿੱਚ ਆਉਂਦੇ ਹਨ। ਉਸਤਤ ਲੋਕਾਂ ਵਿੱਚ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ ਤੱਕ ਪਹੁੰਚਦੀ ਹੈ ਅਤੇ ਜਿੱਤ ਨਾਲ ਡਿੱਗਿਆਂ ਦਾ ਉੱਧਾਰ ਜੋੜਦੀ ਹੈ।',
   'The first row intensifies the power to break asuras and punish strong, unruly opponents. The second gives particular names. Harbans Singh identifies Dhum with Dhumralochan and reads mahikh through the buffalo-faced adversary; these are his local identifications of the compressed names.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਅਸੁਰਾਂ ਨੂੰ ਤੋੜਨ ਅਤੇ ਬਲਵਾਨ ਉਦੰਡਾਂ ਨੂੰ ਦੰਡਣ ਦੀ ਸ਼ਕਤੀ ਵਧਾਉਂਦੀ ਹੈ। ਦੂਜੀ ਖ਼ਾਸ ਨਾਂ ਦਿੰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਧੂਮ ਨੂੰ ਧੂਮ੍ਰਲੋਚਨ ਅਤੇ ਮਹਿਖ ਨੂੰ ਮੱਝ-ਮੁਖ ਵਿਰੋਧੀ ਨਾਲ ਪਛਾਣਦੇ ਹਨ; ਸੰਖੇਪ ਨਾਂਵਾਂ ਦੀਆਂ ਇਹ ਉਨ੍ਹਾਂ ਦੀਆਂ ਸਥਾਨਕ ਪਛਾਣਾਂ ਹਨ।',
   'The third row moves from striking daityas to release from hell and uplifting the lowly. Urdh adhe extends the address above and below. The refrain returns to Mahishasur and the primal character of the praised power, so the catalogue is held within a recurring act of acclaim.',
   'ਤੀਜੀ ਪੰਕਤੀ ਦੈਤਾਂ ਉੱਤੇ ਵਾਰ ਤੋਂ ਨਰਕ-ਮੁਕਤੀ ਅਤੇ ਅਧਮ ਨੂੰ ਉਠਾਉਣ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਉਰਧ ਅਧੇ ਸੰਬੋਧਨ ਨੂੰ ਉੱਪਰ-ਹੇਠਾਂ ਫੈਲਾਉਂਦਾ ਹੈ। ਟੇਕ ਮੁੜ ਮਹਿਖਾਸੁਰ ਅਤੇ ਉਸਤਤ ਕੀਤੀ ਸ਼ਕਤੀ ਦੀ ਮੁੱਢਲੀ ਬ੍ਰਿਤੀ ਵੱਲ ਜਾਂਦੀ ਹੈ; ਇਸ ਤਰ੍ਹਾਂ ਨਾਂਵਾਂ ਦੀ ਲੜੀ ਮੁੜਦੀ ਜੈ-ਧੁਨੀ ਵਿੱਚ ਟਿਕੀ ਹੈ।',
   'Even repeated epithets require local care. Harbans Singh’s padarth here explains kapardan as one who operates or pervades, while his running arth retains the beautiful hair-knot image. Both are reported instead of pretending that one gloss has been repeated without variation. Sardara’s printed witness supplies no local arth for this stanza. The teaching follows the specific sequence of names, rescue and refrain without converting the whole passage into a generic account of inner conflict.',
   'ਦੁਹਰਾਏ ਵਿਸ਼ੇਸ਼ਣ ਵੀ ਸਥਾਨਕ ਧਿਆਨ ਮੰਗਦੇ ਹਨ। ਇੱਥੇ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਪਦਾਰਥ ਕਪਰਦਨ ਨੂੰ ਵਰਤਣ ਵਾਲੀ ਕਰਦਾ ਹੈ, ਪਰ ਚੱਲਦਾ ਅਰਥ ਸੁੰਦਰ ਜੂੜੇ ਦਾ ਬਿੰਬ ਰੱਖਦਾ ਹੈ। ਦੋਵੇਂ ਦਰਜ ਹਨ; ਇੱਕੋ ਅਰਥ ਬਿਨਾ ਫ਼ਰਕ ਦੁਹਰਿਆ ਮੰਨਿਆ ਨਹੀਂ। ਸਰਦਾਰਾ ਦਾ ਛਪਿਆ ਗਵਾਹ ਇਸ ਛੰਦ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦਾ। ਸਿੱਖਿਆ ਨਾਂ, ਉੱਧਾਰ ਅਤੇ ਟੇਕ ਦਾ ਖ਼ਾਸ ਕ੍ਰਮ ਰੱਖਦੀ ਹੈ; ਸਾਰੇ ਪਾਠ ਨੂੰ ਕੇਵਲ ਅੰਦਰਲੀ ਲੜਾਈ ਦਾ ਆਮ ਵਰਣਨ ਨਹੀਂ ਬਣਾਉਂਦੀ।')

ch(213,'Drum, roar and eight gleaming weapons','ਡਮਰੂ, ਗਰਜ ਅਤੇ ਚਮਕਦੇ ਅੱਠ ਸ਼ਸਤ੍ਰ',
   'The praise becomes a scene of sound and movement: a drum sounds, a lion roars, arms tremble with force and eight weapons shine. The victorious power overcomes armies and daityas.',
   'ਉਸਤਤ ਧੁਨੀ ਅਤੇ ਗਤੀ ਦਾ ਦ੍ਰਿਸ਼ ਬਣਦੀ ਹੈ: ਡਮਰੂ ਵੱਜਦਾ, ਸ਼ੇਰ ਗਰਜਦਾ, ਬਾਹਾਂ ਬਲ ਨਾਲ ਫਰਕਦੀਆਂ ਅਤੇ ਅੱਠ ਸ਼ਸਤ੍ਰ ਚਮਕਦੇ ਹਨ। ਜੇਤੂ ਸ਼ਕਤੀ ਫ਼ੌਜਾਂ ਅਤੇ ਦੈਤਾਂ ਨੂੰ ਹਰਾਉਂਦੀ ਹੈ।',
   'The first row coordinates drumbeats, animal roar, moving arms and brilliance. The next names lankuria in a binding or capture image and describes weapons and the crushing of armies. Harbans Singh identifies lankuria with Hanuman; that identification is supplied by the commentary rather than an expanded name in the pinned line.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਡਮਰੂ, ਪਸ਼ੂ ਦੀ ਗਰਜ, ਫਰਕਦੀਆਂ ਬਾਹਾਂ ਅਤੇ ਤੇਜ ਨੂੰ ਜੋੜਦੀ ਹੈ। ਅਗਲੀ ਲੰਕੁੜੀਆ ਨੂੰ ਫਾਹੁਣ ਜਾਂ ਬੰਨ੍ਹਣ ਦੇ ਬਿੰਬ ਵਿੱਚ ਲੈਂਦੀ, ਫਿਰ ਸ਼ਸਤ੍ਰ ਅਤੇ ਦਲਾਂ ਨੂੰ ਮਥਣਾ ਦੱਸਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਲੰਕੁੜੀਆ ਦੀ ਪਛਾਣ ਹਨੂਮਾਨ ਨਾਲ ਕਰਦੇ ਹਨ; ਇਹ ਟੀਕੇ ਦੀ ਪਛਾਣ ਹੈ, ਮੂਲ ਪੰਕਤੀ ਵਿੱਚ ਖੁੱਲ੍ਹਾ ਲਿਖਿਆ ਨਾਂ ਨਹੀਂ।',
   'Eight weapons, shining ornaments and the hiss of a serpent add light and sound to the battle scene. The refrain closes with dait jin, the victor over daityas. The ornaments do not soften the force of the weapon imagery; beauty and destructive power occur together.',
   'ਅੱਠ ਸ਼ਸਤ੍ਰ, ਦਮਕਦੇ ਭੂਖਣ ਅਤੇ ਸੱਪ ਦੀ ਫੁੰਕਾਰ ਜੁੱਧ-ਦ੍ਰਿਸ਼ ਵਿੱਚ ਚਾਨਣ ਅਤੇ ਧੁਨੀ ਜੋੜਦੇ ਹਨ। ਟੇਕ ਦਾ ਅੰਤ ਦੈਤ ਜਿਣੰ, ਦੈਤਾਂ ਨੂੰ ਜਿੱਤਣ ਵਾਲੀ, ਨਾਲ ਹੁੰਦਾ ਹੈ। ਭੂਖਣ ਸ਼ਸਤ੍ਰਾਂ ਦੀ ਤੀਬਰਤਾ ਘਟਾਉਂਦੇ ਨਹੀਂ; ਸੁੰਦਰਤਾ ਅਤੇ ਸੰਹਾਰਕ ਸ਼ਕਤੀ ਇਕੱਠੇ ਆਉਂਦੀਆਂ ਹਨ।',
   'The clustered sound words make force audible instead of explaining it abstractly. Harbans Singh’s Hanuman identification and eight-weapon gloss are retained as attributed readings; Sardara prints the stanza without explaining it. Nothing here authorizes adding a new episode or a chronology for the named figure. The educational reading stays with the text’s capture, arms, ornaments and victory cry.',
   'ਇਕੱਠੇ ਧੁਨੀ-ਪਦ ਸ਼ਕਤੀ ਨੂੰ ਨਿਰਾ ਖ਼ਿਆਲ ਬਣਾਉਣ ਦੀ ਥਾਂ ਸੁਣਾਉਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਹਨੂਮਾਨ-ਪਛਾਣ ਅਤੇ ਅੱਠ ਸ਼ਸਤ੍ਰਾਂ ਦਾ ਅਰਥ ਨਾਂ-ਸਹਿਤ ਰੱਖੇ ਹਨ; ਸਰਦਾਰਾ ਛੰਦ ਛਾਪਦੇ ਹਨ, ਉਸ ਦੀ ਵਿਆਖਿਆ ਨਹੀਂ ਕਰਦੇ। ਇਸ ਨਾਲ ਉਸ ਹਸਤੀ ਦਾ ਨਵਾਂ ਪ੍ਰਸੰਗ ਜਾਂ ਸਮੇਂ ਦਾ ਕ੍ਰਮ ਜੋੜਨ ਦਾ ਆਧਾਰ ਨਹੀਂ ਮਿਲਦਾ। ਸਿੱਖਿਆ ਫਾਹੁਣ, ਬਾਹਾਂ, ਭੂਖਣ ਅਤੇ ਜੈ-ਧੁਨੀ ਤੱਕ ਪਾਠ ਨਾਲ ਰਹਿੰਦੀ ਹੈ।')

ch(214,'Battlefield, arrows and the expanse of realms','ਜੰਗ-ਭੂਮੀ, ਤੀਰ ਅਤੇ ਲੋਕਾਂ ਦਾ ਪਸਾਰਾ',
   'Chand and Mund are struck down amid a blood-marked battlefield. Lightning, banners, serpents and a rain of arrows proclaim power across earth, sky, heights and depths.',
   'ਚੰਡ ਅਤੇ ਮੁੰਡ ਖ਼ੂਨ-ਭਰੀ ਜੰਗ-ਭੂਮੀ ਵਿੱਚ ਮਾਰੇ ਜਾਂਦੇ ਹਨ। ਬਿਜਲੀ, ਝੰਡੇ, ਸੱਪ ਅਤੇ ਤੀਰਾਂ ਦੀ ਵਰਖਾ ਧਰਤੀ, ਅਕਾਸ਼, ਉਚਾਈ ਅਤੇ ਨੀਵਾਣ ਤੱਕ ਸ਼ਕਤੀ ਪ੍ਰਗਟ ਕਰਦੇ ਹਨ।',
   'The opening names the two adversaries and repeats the breaking of what appears unbreakable. Harbans Singh explains khun khite through blood on the battlefield. Flashing lightning, moving standards and serpent cries then accompany victory over warriors.',
   'ਸ਼ੁਰੂ ਦੋ ਵਿਰੋਧੀਆਂ ਦੇ ਨਾਂ ਲੈਂਦਾ ਅਤੇ ਅਟੁੱਟ ਜਾਪਦੇ ਨੂੰ ਤੋੜਨਾ ਦੁਹਰਾਉਂਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਖੂਨ ਖਿਤੇ ਨੂੰ ਜੰਗ-ਭੂਮੀ ਦੇ ਖ਼ੂਨ ਰਾਹੀਂ ਕਰਦੇ ਹਨ। ਫਿਰ ਚਮਕਦੀ ਬਿਜਲੀ, ਫਰਕਦੇ ਝੰਡੇ ਅਤੇ ਸੱਪਾਂ ਦੀ ਫੁੰਕਾਰ ਜੋਧਿਆਂ ਉੱਤੇ ਜਿੱਤ ਨਾਲ ਆਉਂਦੇ ਹਨ।',
   'The arrow-stream strikes the wicked. Pusht praharkhan is read locally by Harbans Singh as bringing joy to the strong fighters, not simply another synonym for killing them. The last row opens the field of praise through earth, sky, below and above.',
   'ਤੀਰਾਂ ਦੀ ਧਾਰ ਦੁਸ਼ਟਾਂ ਉੱਤੇ ਪੈਂਦੀ ਹੈ। ਪੁਸਟ ਪ੍ਰਹਰਖਣਿ ਨੂੰ ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਬਲਵਾਨ ਜੋਧਿਆਂ ਨੂੰ ਖ਼ੁਸ਼ ਕਰਨ ਵਜੋਂ ਲੈਂਦੇ ਹਨ, ਉਨ੍ਹਾਂ ਨੂੰ ਮਾਰਨ ਦਾ ਹੋਰ ਸਮਾਨਾਰਥੀ ਨਹੀਂ। ਅੰਤਲੀ ਪੰਕਤੀ ਧਰਤੀ, ਅਕਾਸ਼, ਹੇਠਾਂ ਅਤੇ ਉੱਪਰ ਰਾਹੀਂ ਉਸਤਤ ਦਾ ਖੇਤਰ ਖੋਲ੍ਹਦੀ ਹੈ।',
   'The pinned ending has ਭੂਮ ਅਕਾਸ, while Harbans Singh’s print reads ਭੂਮ ਰਸਾਤਲ at the corresponding place. Sky and the lower realm are different words and are not silently exchanged. Sardara’s witness remains a text-only witness for this sequence. The local praharkhan reading also matters: the poem distinguishes those who are encouraged from the enemies who are crushed, rather than applying one violent gloss to every epithet.',
   'ਮੂਲ ਅੰਤ ਵਿੱਚ ਭੂਮ ਅਕਾਸ ਹੈ, ਜਦਕਿ ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਛਪਾਈ ਉਸ ਥਾਂ ਭੂਮ ਰਸਾਤਲ ਦਿੰਦੀ ਹੈ। ਅਕਾਸ਼ ਅਤੇ ਹੇਠਲਾ ਲੋਕ ਵੱਖ ਸ਼ਬਦ ਹਨ; ਇਹ ਚੁੱਪਚਾਪ ਬਦਲੇ ਨਹੀਂ। ਇਸ ਲੜੀ ਵਿੱਚ ਸਰਦਾਰਾ ਦਾ ਗਵਾਹ ਕੇਵਲ ਪਾਠ ਦਾ ਗਵਾਹ ਹੈ। ਪ੍ਰਹਰਖਣਿ ਦਾ ਸਥਾਨਕ ਅਰਥ ਵੀ ਜ਼ਰੂਰੀ ਹੈ: ਕਾਵਿ ਹੌਸਲਾ ਪਾਉਣ ਵਾਲਿਆਂ ਨੂੰ ਮਥੇ ਜਾਂਦੇ ਵਿਰੋਧੀਆਂ ਤੋਂ ਵੱਖ ਕਰਦਾ ਹੈ; ਹਰ ਵਿਸ਼ੇਸ਼ਣ ਉੱਤੇ ਇੱਕੋ ਹਿੰਸਕ ਅਰਥ ਨਹੀਂ ਲਗਦਾ।')

ch(215,'Radiance, fierce battle and dharam','ਤੇਜ, ਘੋਰ ਜੁੱਧ ਅਤੇ ਧਰਮ',
   'A lightning-like smile and world-illumining beauty stand beside terrifying battle images. The sword-bearing power defeats Raktasur, consumes cruelty and is acclaimed as the destroyer of sin and upholder of dharam.',
   'ਬਿਜਲੀ ਵਰਗੀ ਮੁਸਕਾਨ ਅਤੇ ਜਗਤ ਨੂੰ ਚਾਨਣ ਕਰਦੀ ਛਬਿ ਨਾਲ ਭਿਆਨਕ ਜੰਗ ਦੇ ਬਿੰਬ ਆਉਂਦੇ ਹਨ। ਖੜਗਧਾਰੀ ਸ਼ਕਤੀ ਰਕਤਾਸੁਰ ਨੂੰ ਹਰਾਉਂਦੀ, ਨਿਰਦਯਤਾ ਨੂੰ ਖਾਂਦੀ ਅਤੇ ਪਾਪ ਮਿਟਾ ਕੇ ਧਰਮ ਕਰਨ ਵਾਲੀ ਵਜੋਂ ਜੈ ਪਾਉਂਦੀ ਹੈ।',
   'The first row brings together radiant laughter, a dwelling of beauty, illumination of creation and an inscrutable course. The second names the consuming of Raktasur and the force of battle, then includes the destruction of cruel human beings within the stated commitment to dharam.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਚਮਕਦਾ ਹਾਸਾ, ਛਬਿ ਦਾ ਨਿਵਾਸ, ਸ੍ਰਿਸ਼ਟੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਗੁਪਤ ਗਤੀ ਇਕੱਠੇ ਕਰਦੀ ਹੈ। ਦੂਜੀ ਰਕਤਾਸੁਰ ਨੂੰ ਖਾਣ ਅਤੇ ਜੁੱਧ ਦੇ ਬਲ ਦਾ ਨਾਂ ਲੈਂਦੀ, ਫਿਰ ਨਿਰਦਈ ਮਨੁੱਖਾਂ ਦਾ ਨਾਸ ਧਰਮ-ਬ੍ਰਿਤੀ ਨਾਲ ਰੱਖਦੀ ਹੈ।',
   'The third row retains the severe images of blood-drinking and fire, together with mastery over yoga and the sword in hand. The refrain turns these descriptions toward the defeat of Mahishasur and the removal of sin. The wording does not permit replacing the fierce imagery with a merely decorative picture.',
   'ਤੀਜੀ ਪੰਕਤੀ ਖ਼ੂਨ ਪੀਣ ਅਤੇ ਅੱਗ ਦੇ ਤੀਖੇ ਬਿੰਬਾਂ ਨਾਲ ਜੋਗ ਉੱਤੇ ਜਿੱਤ ਅਤੇ ਹੱਥ ਦੀ ਤਲਵਾਰ ਰੱਖਦੀ ਹੈ। ਟੇਕ ਇਨ੍ਹਾਂ ਨੂੰ ਮਹਿਖਾਸੁਰ ਦੀ ਹਾਰ ਅਤੇ ਪਾਪ ਦੇ ਨਾਸ ਵੱਲ ਮੋੜਦੀ ਹੈ। ਇਸ ਸ਼ਬਦਾਵਲੀ ਨੂੰ ਨਿਰੇ ਸਜਾਵਟੀ ਚਿੱਤਰ ਨਾਲ ਨਹੀਂ ਬਦਲਿਆ ਜਾ ਸਕਦਾ।',
   'Harbans Singh’s local arth interprets the named combat within the goddess-power sequence. Sardara supplies the printed verse but no explanation, so agreement about its theology cannot be claimed. Beauty and terror are deliberately adjacent; dharam is the stated measure within this praise. That literary relation is not a license for a reader to identify present-day people as asuras or to imitate the scene’s violence.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨਾਂਵਾਲੇ ਜੁੱਧ ਨੂੰ ਦੇਵੀ-ਸ਼ਕਤੀ ਵਾਲੀ ਲੜੀ ਵਿੱਚ ਖੋਲ੍ਹਦਾ ਹੈ। ਸਰਦਾਰਾ ਛਪਿਆ ਪਦ ਦਿੰਦੇ ਹਨ ਪਰ ਵਿਆਖਿਆ ਨਹੀਂ, ਇਸ ਲਈ ਇਸ ਦੇ ਧਾਰਮਿਕ ਅਰਥ ਉੱਤੇ ਸਹਿਮਤੀ ਦਾ ਦਾਅਵਾ ਨਹੀਂ। ਸੁੰਦਰਤਾ ਅਤੇ ਭੈ ਨੇੜੇ ਰੱਖੇ ਹਨ; ਧਰਮ ਉਸਤਤ ਦਾ ਦੱਸਿਆ ਮਾਪ ਹੈ। ਇਹ ਸਾਹਿਤਕ ਸਬੰਧ ਪਾਠਕ ਨੂੰ ਅੱਜ ਦੇ ਲੋਕਾਂ ਨੂੰ ਅਸੁਰ ਆਖਣ ਜਾਂ ਦ੍ਰਿਸ਼ ਦੀ ਹਿੰਸਾ ਦੁਹਰਾਉਣ ਦੀ ਆਗਿਆ ਨਹੀਂ ਦਿੰਦਾ।')

ch(216,'Eight arms and the keeping of a promise','ਅੱਠ ਬਾਹਾਂ ਅਤੇ ਬਚਨ ਨਿਭਾਉਣਾ',
   'The power that burns wrongdoing also rescues creation. Armed and radiant, with eight extended arms, she keeps her word and shines through earth, sky, the lower realms and water.',
   'ਪਾਪ ਸਾੜਨ ਵਾਲੀ ਸ਼ਕਤੀ ਸ੍ਰਿਸ਼ਟੀ ਦਾ ਉੱਧਾਰ ਵੀ ਕਰਦੀ ਹੈ। ਸ਼ਸਤ੍ਰਧਾਰੀ ਅਤੇ ਤੇਜਸਵੀ, ਅੱਠ ਵਿਸਤ੍ਰਿਤ ਬਾਹਾਂ ਵਾਲੀ, ਉਹ ਬਚਨ ਨਿਭਾਉਂਦੀ ਅਤੇ ਧਰਤੀ, ਅਕਾਸ਼, ਪਤਾਲ ਤੇ ਜਲ ਵਿੱਚ ਚਮਕਦੀ ਹੈ।',
   'Agh ogh is the mass of sins, paired with burning the wicked and saving the world. Serpent hiss, lion roar and weapon-strikes make the next row active and audible; pure understanding remains part of the address.',
   'ਅਘ ਓਘ ਪਾਪਾਂ ਦਾ ਸਮੂਹ ਹੈ; ਨਾਲ ਦੁਸ਼ਟ ਨੂੰ ਸਾੜਨਾ ਅਤੇ ਸ੍ਰਿਸ਼ਟੀ ਨੂੰ ਬਚਾਉਣਾ ਹੈ। ਸੱਪ ਦੀ ਫੁੰਕਾਰ, ਸ਼ੇਰ ਦੀ ਗਰਜ ਅਤੇ ਸ਼ਸਤ੍ਰ-ਵਾਰ ਅਗਲੀ ਪੰਕਤੀ ਨੂੰ ਕਰਮ ਅਤੇ ਧੁਨੀ ਦਿੰਦੇ ਹਨ; ਸੁੱਧ ਮਤਿ ਵੀ ਸੰਬੋਧਨ ਦਾ ਹਿੱਸਾ ਹੈ।',
   'Harbans Singh takes saihathi as a spear and sanah as armour. Asht prabahan describes eight long or extended arms, followed by bol nibahan, fidelity to a spoken commitment. The last row names the broad realms in which this unmatched radiance is praised.',
   'ਹਰਬੰਸ ਸਿੰਘ ਸੈਹਥੀ ਨੂੰ ਬਰਛੀ ਅਤੇ ਸਨਾਹ ਨੂੰ ਕਵਚ ਕਰਦੇ ਹਨ। ਅਸਟ ਪ੍ਰਬਾਹਨਿ ਅੱਠ ਲੰਮੀਆਂ ਜਾਂ ਵਿਸਤ੍ਰਿਤ ਬਾਹਾਂ ਹੈ; ਇਸ ਪਿੱਛੋਂ ਬੋਲ ਨਿਬਾਹਨਿ, ਦਿੱਤੇ ਬਚਨ ਦੀ ਪਾਲਣਾ, ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਉਹ ਵੱਡੇ ਲੋਕ ਗਿਣਦੀ ਹੈ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਇਹ ਅਤੁਲ ਤੇਜ ਮੰਨਿਆ ਹੈ।',
   'The stanza’s distinctive addition is reliability: the arms do more than display force, because the bearer also keeps a promise. Harbans Singh’s spear, armour and eight-arm explanations are local to these words. Sardara’s witness has no arth for 216. The eight-armed image remains part of the poem’s feminine martial depiction; it is not turned into an anatomical statement about the formless Divine.',
   'ਛੰਦ ਦੀ ਖ਼ਾਸ ਵਾਧੂ ਗੱਲ ਭਰੋਸੇਯੋਗਤਾ ਹੈ: ਬਾਹਾਂ ਕੇਵਲ ਬਲ ਨਹੀਂ ਵਿਖਾਉਂਦੀਆਂ, ਕਿਉਂਕਿ ਧਾਰਨ ਵਾਲੀ ਬਚਨ ਵੀ ਨਿਭਾਉਂਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਬਰਛੀ, ਕਵਚ ਅਤੇ ਅੱਠ ਬਾਹਾਂ ਵਾਲੇ ਅਰਥ ਇਨ੍ਹਾਂ ਪਦਾਂ ਨਾਲ ਸਥਾਨਕ ਹਨ। ਸਰਦਾਰਾ ਦੇ ਗਵਾਹ ਵਿੱਚ 216 ਦਾ ਅਰਥ ਨਹੀਂ। ਅੱਠ-ਬਾਹਾਂ ਦਾ ਬਿੰਬ ਕਾਵਿ ਦੇ ਇਸਤ੍ਰੀ-ਰੂਪੀ ਜੁੱਧਕ ਚਿੱਤਰ ਦਾ ਹਿੱਸਾ ਰਹਿੰਦਾ ਹੈ; ਇਹ ਨਿਰਾਕਾਰ ਪ੍ਰਭੂ ਦੇ ਸਰੀਰ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਬਣਦਾ।')

ch(217,'Pride broken beneath the flag of dharam','ਧਰਮ-ਧੁਜ ਹੇਠ ਟੁੱਟਦਾ ਹੰਕਾਰ',
   'The stanza links the defeat of named adversaries with the breaking of pride and delusion. Moonlight, solar brilliance and eight arms gather around the image of dharam’s raised standard.',
   'ਛੰਦ ਨਾਂਵਾਲੇ ਵਿਰੋਧੀਆਂ ਦੀ ਹਾਰ ਨੂੰ ਹੰਕਾਰ ਅਤੇ ਭਰਮ ਦੇ ਨਾਸ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਚੰਦ ਦੀ ਚਾਨਣੀ, ਸੂਰਜ ਦਾ ਤੇਜ ਅਤੇ ਅੱਠ ਬਾਹਾਂ ਧਰਮ ਦੀ ਉੱਚੀ ਧੁਜ ਦੇ ਬਿੰਬ ਨਾਲ ਆਉਂਦੇ ਹਨ।',
   'The flashing chachar weapon is followed by the defeat of Chhichhur and Dhum, and the crushing of darap, pride. The second row combines a difficult bodily epithet with mastery over yoga, the crushing of humans and a hidden account. The exact difficult word is retained for the reader.',
   'ਚਾਚਰ ਸ਼ਸਤ੍ਰ ਦੀ ਚਮਕ ਪਿੱਛੋਂ ਚਿਛੁਰ ਅਤੇ ਧੂਮ ਦੀ ਹਾਰ ਅਤੇ ਦ੍ਰਪ, ਹੰਕਾਰ, ਨੂੰ ਮਥਣਾ ਹੈ। ਦੂਜੀ ਪੰਕਤੀ ਇੱਕ ਔਖੇ ਦੇਹੀ ਵਿਸ਼ੇਸ਼ਣ ਨਾਲ ਜੋਗ-ਜਿੱਤ, ਮਨੁੱਖਾਂ ਨੂੰ ਮਥਣਾ ਅਤੇ ਗੁਪਤ ਕਥਾ ਜੋੜਦੀ ਹੈ। ਔਖਾ ਅਸਲ ਪਦ ਪਾਠਕ ਲਈ ਅਬਦਲ ਹੈ।',
   'The next row names the ending of karma’s hold, lunar illumination, solar radiance and eight arms. The refrain then explicitly places the destruction of bharam beside dharam’s flag. These two terms give an interpretive direction to the surrounding spectacle.',
   'ਅਗਲੀ ਪੰਕਤੀ ਕਰਮ ਦੀ ਪਕੜ ਦੇ ਅੰਤ, ਚੰਦ-ਪ੍ਰਕਾਸ਼, ਸੂਰਜ-ਤੇਜ ਅਤੇ ਅੱਠ ਬਾਹਾਂ ਦਾ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਟੇਕ ਫਿਰ ਸਪਸ਼ਟ ਭਰਮ ਦੇ ਨਾਸ ਨੂੰ ਧਰਮ ਦੀ ਧੁਜ ਨਾਲ ਰੱਖਦੀ ਹੈ। ਇਹ ਦੋ ਪਦ ਆਲੇ-ਦੁਆਲੇ ਦੇ ਦ੍ਰਿਸ਼ ਨੂੰ ਅਰਥਕ ਦਿਸ਼ਾ ਦਿੰਦੇ ਹਨ।',
   'The pinned row reads ਦਾੜ੍ਹੀ ਪ੍ਰਦੰਤੇ; Harbans Singh prints ਦਾਡਵੀ ਪ੍ਰਦੰਤੇ and explains beautiful teeth like pomegranate seeds. That explanation depends on his different word form and is not presented as an uncontested literal gloss of ਦਾੜ੍ਹੀ. Sardara gives no local arth to resolve the issue. The broader movement from shattered pride to dharam’s flag is clear, while this exact epithet remains a qualified-review question.',
   'ਮੂਲ ਪੰਕਤੀ ਦਾੜ੍ਹੀ ਪ੍ਰਦੰਤੇ ਹੈ; ਹਰਬੰਸ ਸਿੰਘ ਦਾਡਵੀ ਪ੍ਰਦੰਤੇ ਛਾਪ ਕੇ ਅਨਾਰ ਦੇ ਦਾਣਿਆਂ ਵਰਗੇ ਸੁੰਦਰ ਦੰਦ ਕਰਦੇ ਹਨ। ਉਹ ਅਰਥ ਉਨ੍ਹਾਂ ਦੇ ਵੱਖ ਪਦ-ਰੂਪ ਉੱਤੇ ਟਿਕਿਆ ਹੈ; ਉਸ ਨੂੰ ਦਾੜ੍ਹੀ ਦਾ ਨਿਰਵਿਵਾਦ ਸ਼ਾਬਦਿਕ ਅਰਥ ਨਹੀਂ ਦੱਸਿਆ। ਸਰਦਾਰਾ ਇਸ ਮਸਲੇ ਨੂੰ ਸੁਲਝਾਉਣ ਲਈ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਟੁੱਟੇ ਹੰਕਾਰ ਤੋਂ ਧਰਮ ਦੀ ਧੁਜ ਤੱਕ ਦੀ ਚਾਲ ਸਪਸ਼ਟ ਹੈ, ਪਰ ਇਹ ਖ਼ਾਸ ਵਿਸ਼ੇਸ਼ਣ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ।')

ch(218,'Lion-riding power and the primal maiden','ਸ਼ੇਰ-ਸਵਾਰ ਸ਼ਕਤੀ ਅਤੇ ਆਦਿ ਕੁਮਾਰੀ',
   'Anklet bells, shining weapons and a serpent’s hiss accompany a lion-riding figure. The praise names her the primal maiden, unfathomable and present throughout creation.',
   'ਘੁੰਘਰੂਆਂ ਦੀ ਧੁਨੀ, ਚਮਕਦੇ ਸ਼ਸਤ੍ਰ ਅਤੇ ਸੱਪ ਦੀ ਫੁੰਕਾਰ ਸ਼ੇਰ-ਸਵਾਰ ਸਰੂਪ ਨਾਲ ਹਨ। ਉਸਤਤ ਉਸ ਨੂੰ ਆਦਿ ਕੁਮਾਰੀ, ਅਗਾਧ ਅਤੇ ਸ੍ਰਿਸ਼ਟੀ ਵਿੱਚ ਵਿਆਪਕ ਕਹਿੰਦੀ ਹੈ।',
   'The first row makes dharam’s standard move with bells, weapons and serpent sound. The next combines resounding laughter, dwelling throughout creation, destruction of the wicked and movement around the whole circuit. Harbans Singh reads the laughter phrase through an intense, loud laugh.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਧਰਮ ਦੀ ਧੁਜ ਨੂੰ ਘੁੰਘਰੂ, ਸ਼ਸਤ੍ਰ ਅਤੇ ਸੱਪ ਦੀ ਧੁਨੀ ਨਾਲ ਚਲਾਉਂਦੀ ਹੈ। ਅਗਲੀ ਗੂੰਜਦਾ ਹਾਸਾ, ਸ੍ਰਿਸ਼ਟੀ ਵਿੱਚ ਨਿਵਾਸ, ਦੁਸ਼ਟਾਂ ਦਾ ਨਾਸ ਅਤੇ ਸਾਰੇ ਚੱਕਰ ਵਿੱਚ ਗਤੀ ਜੋੜਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਹਾਸੇ ਵਾਲਾ ਪਦ ਤਿੱਖੇ, ਉੱਚੇ ਹਾਸੇ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'Kesari pravah identifies the lion as the vehicle; pure armour accompanies a nature that cannot be reached or fathomed. Ek brite presents singleness amid the many images. The refrain’s adi kumari keeps the feminine address explicit.',
   'ਕੇਸਰੀ ਪ੍ਰਵਾਹੇ ਸ਼ੇਰ ਨੂੰ ਸਵਾਰੀ ਕਰਦਾ ਹੈ; ਸੁੱਧ ਕਵਚ ਨਾਲ ਅਗਮ ਅਤੇ ਅਥਾਹ ਬ੍ਰਿਤੀ ਆਉਂਦੀ ਹੈ। ਏਕ ਬ੍ਰਿਤੇ ਅਨੇਕ ਬਿੰਬਾਂ ਵਿੱਚ ਏਕਤਾ ਦੱਸਦਾ ਹੈ। ਟੇਕ ਦਾ ਆਦਿ ਕੁਮਾਰਿ ਇਸਤ੍ਰੀ-ਸੰਬੋਧਨ ਸਪਸ਼ਟ ਰੱਖਦਾ ਹੈ।',
   'Harbans Singh’s running arth specifically calls the referent the power of the One Formless, while retaining the maiden and lion-rider imagery. This is his stated interpretive bridge, not a consensus attributed to Sardara, whose explanation is withheld. The pinned ਅਸ ਟਾਟ spacing is also preserved beside the commentary’s joined laughter form. The reading neither erases the goddess imagery nor treats its pictorial body as a limit on the One.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਖ਼ਾਸ ਤੌਰ ਉੱਤੇ ਇਕ ਨਿਰੰਕਾਰ ਦੀ ਸ਼ਕਤੀ ਆਖਦਾ ਹੈ, ਨਾਲ ਕੁਮਾਰੀ ਅਤੇ ਸ਼ੇਰ-ਸਵਾਰ ਬਿੰਬ ਰੱਖਦਾ ਹੈ। ਇਹ ਉਨ੍ਹਾਂ ਦਾ ਦੱਸਿਆ ਵਿਆਖਿਆਤਮਕ ਜੋੜ ਹੈ, ਸਰਦਾਰਾ ਦੀ ਸਹਿਮਤੀ ਨਹੀਂ; ਸਰਦਾਰਾ ਨੇ ਅਰਥ ਨਹੀਂ ਦਿੱਤਾ। ਮੂਲ ਅਸ ਟਾਟ ਦੀ ਵਿੱਥ ਵੀ ਟੀਕੇ ਦੇ ਜੁੜੇ ਹਾਸੇ-ਪਦ ਦੇ ਨਾਲ ਅਬਦਲ ਰਹਿੰਦੀ ਹੈ। ਪੜ੍ਹਤ ਨਾ ਦੇਵੀ-ਬਿੰਬ ਮਿਟਾਉਂਦੀ ਹੈ ਅਤੇ ਨਾ ਚਿੱਤਰਤ ਦੇਹ ਨੂੰ ਇੱਕ ਦੀ ਹੱਦ ਬਣਾਉਂਦੀ ਹੈ।')

ch(219,'From a named maiden to every place','ਨਾਂਵਾਲੀ ਕੁਮਾਰੀ ਤੋਂ ਹਰ ਥਾਂ ਤੱਕ',
   'Devas, humans and sages bow before the power that removes corruption and raises the fallen. Adorned with a bell-girdle and riding a lion, she is praised in air, sky, fire and the depths.',
   'ਦੇਵਤੇ, ਮਨੁੱਖ ਅਤੇ ਮੁਨੀ ਉਸ ਸ਼ਕਤੀ ਨੂੰ ਨਮਸਕਾਰਦੇ ਹਨ ਜੋ ਭ੍ਰਿਸ਼ਟਤਾ ਦੂਰ ਕਰਦੀ ਅਤੇ ਡਿੱਗਿਆਂ ਨੂੰ ਉਠਾਉਂਦੀ ਹੈ। ਕਿੰਕਣੀ ਨਾਲ ਸਜੀ ਅਤੇ ਸ਼ੇਰ ਉੱਤੇ ਸਵਾਰ ਉਹ ਹਵਾ, ਅਕਾਸ਼, ਅੱਗ ਅਤੇ ਨੀਵਾਣਾਂ ਵਿੱਚ ਉਸਤਤ ਪਾਉਂਦੀ ਹੈ।',
   'The first row gathers three classes of worshippers and sets their bowing beside the defeat of wickedness, corruption and death. Kavaru kumare is then linked to lifting the lowly and removal from hell. Harbans Singh identifies this expression with the maiden of Kamrup.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਨਮਸਕਾਰ ਕਰਨ ਵਾਲਿਆਂ ਦੇ ਤਿੰਨ ਵਰਗ ਇਕੱਠੇ ਕਰਦੀ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਨਮਨ ਨੂੰ ਦੁਸ਼ਟਤਾ, ਭ੍ਰਿਸ਼ਟਤਾ ਤੇ ਮੌਤ ਦੀ ਹਾਰ ਨਾਲ ਰੱਖਦੀ ਹੈ। ਕਾਵਰੂ ਕੁਮਾਰੇ ਫਿਰ ਅਧਮ ਨੂੰ ਉਠਾਉਣ ਅਤੇ ਨਰਕ ਤੋਂ ਬਚਾਉਣ ਨਾਲ ਜੁੜਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਇਸ ਪਦ ਦੀ ਪਛਾਣ ਕਾਮਰੂਪ ਦੀ ਕੁਮਾਰੀ ਨਾਲ ਕਰਦੇ ਹਨ।',
   'The ornamented girdle, attraction of devas and humans, lion-riding and lower-realm imagery follow. The refrain then widens the address to sabh thaur nivas, dwelling everywhere, with air, netherworld, sky and fire named in turn.',
   'ਸਜੀ ਕਿੰਕਣੀ, ਦੇਵਤਿਆਂ-ਮਨੁੱਖਾਂ ਨੂੰ ਮੋਹਣਾ, ਸ਼ੇਰ ਦੀ ਸਵਾਰੀ ਅਤੇ ਹੇਠਲੇ ਲੋਕ ਦਾ ਬਿੰਬ ਅੱਗੇ ਹਨ। ਟੇਕ ਫਿਰ ਸਭ ਠੌਰ ਨਿਵਾਸਨ ਨਾਲ ਸੰਬੋਧਨ ਵੱਡਾ ਕਰਦੀ ਹੈ; ਹਵਾ, ਪਤਾਲ, ਅਕਾਸ਼ ਅਤੇ ਅੱਗ ਵਾਰੀ-ਵਾਰੀ ਗਿਣੇ ਹਨ।',
   'A local-looking name and all-place presence occur in the same stanza. Harbans Singh supplies the Kamrup identification; it remains an attributed identification, not a separately verified geographical or historical assertion. Sardara does not supply arth here. The poetic movement is therefore described without forcing the named maiden and universal presence into two unrelated subjects or silently removing either side.',
   'ਥਾਂ ਨਾਲ ਜੁੜਦਾ ਜਾਪਦਾ ਨਾਂ ਅਤੇ ਸਭ-ਥਾਂ ਹਾਜ਼ਰੀ ਇੱਕੋ ਛੰਦ ਵਿੱਚ ਹਨ। ਕਾਮਰੂਪ ਦੀ ਪਛਾਣ ਹਰਬੰਸ ਸਿੰਘ ਦਿੰਦੇ ਹਨ; ਉਹ ਨਾਂ-ਸਹਿਤ ਪਛਾਣ ਹੈ, ਵੱਖ ਜਾਂਚਿਆ ਭੂਗੋਲਕ ਜਾਂ ਇਤਿਹਾਸਕ ਦਾਅਵਾ ਨਹੀਂ। ਸਰਦਾਰਾ ਇੱਥੇ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਇਸ ਲਈ ਕਾਵਿ ਦੀ ਚਾਲ ਦੋਵੇਂ ਪੱਖ ਰੱਖ ਕੇ ਦੱਸੀ ਹੈ; ਨਾਂਵਾਲੀ ਕੁਮਾਰੀ ਅਤੇ ਸਰਬ-ਹਾਜ਼ਰੀ ਨੂੰ ਦੋ ਅਸੰਬੰਧਤ ਵਿਸ਼ੇ ਨਹੀਂ ਬਣਾਇਆ ਅਤੇ ਕੋਈ ਪੱਖ ਮਿਟਾਇਆ ਨਹੀਂ।')

ch(220,'Fierce radiance that removes affliction','ਦੁੱਖ ਹਟਾਉਂਦਾ ਤਿੱਖਾ ਤੇਜ',
   'The praise calls on a fierce, radiant power to remove crisis and lift the fallen. Pain and fault are burned away, purity is bestowed, and the weapon-bearing presence is acclaimed as primal and unfathomable.',
   'ਉਸਤਤ ਸੰਕਟ ਹਟਾਉਣ ਅਤੇ ਅਧਮ ਨੂੰ ਉਠਾਉਣ ਵਾਲੀ ਤਿੱਖੀ ਤੇਜਸਵੀ ਸ਼ਕਤੀ ਨੂੰ ਸੰਬੋਧਦੀ ਹੈ। ਦੁੱਖ ਅਤੇ ਦੋਖ ਸੜਦੇ, ਸੁੱਧਤਾ ਬਖ਼ਸ਼ੀ ਜਾਂਦੀ ਅਤੇ ਸ਼ਸਤ੍ਰਧਾਰੀ ਹਾਜ਼ਰੀ ਆਦਿ ਤੇ ਅਗਾਧ ਵਜੋਂ ਜੈ ਪਾਉਂਦੀ ਹੈ।',
   'The first two rows join rescue with a sharp, quick-flaring nature, then the burning of distress and wrongdoing with mastery over flame. Adi anadi holds being the origin together with having no beginning; agadh refuses a measurable depth.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਉੱਧਾਰ ਨੂੰ ਤਿੱਖੇ, ਛੇਤੀ ਭੜਕਦੇ ਸੁਭਾਵ ਨਾਲ ਜੋੜਦੀਆਂ ਹਨ; ਫਿਰ ਦੁੱਖ-ਦੋਖ ਸਾੜਨ ਨਾਲ ਜ੍ਵਾਲਾ ਉੱਤੇ ਜਿੱਤ ਹੈ। ਆਦਿ ਅਨਾਦਿ ਸਭ ਦਾ ਮੁੱਢ ਹੋਣਾ ਅਤੇ ਆਪਣਾ ਮੁੱਢ ਨਾ ਹੋਣਾ ਇਕੱਠੇ ਰੱਖਦਾ ਹੈ; ਅਗਾਧ ਮਾਪੀ ਡੂੰਘਾਈ ਨਕਾਰਦਾ ਹੈ।',
   'The third row names the bestowal of purity, a difficult removal phrase, heat and radiance, and remembrance. Harbans Singh’s arth connects the last phrase with responding to the one who chants. The refrain returns to weapons and a primal presence beyond counting or full disclosure.',
   'ਤੀਜੀ ਪੰਕਤੀ ਸੁੱਧਤਾ ਦੀ ਬਖ਼ਸ਼ਿਸ਼, ਇੱਕ ਔਖਾ ਹਟਾਉਣ ਵਾਲਾ ਪਦ, ਤਪਸ਼-ਤੇਜ ਅਤੇ ਜਪ ਦਾ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਅੰਤਲੇ ਪਦ ਨੂੰ ਜਪਣ ਵਾਲੇ ਨੂੰ ਫਲ ਦੇਣ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਟੇਕ ਫਿਰ ਸ਼ਸਤ੍ਰ ਅਤੇ ਗਿਣਤੀ ਜਾਂ ਪੂਰੇ ਭੇਦ ਤੋਂ ਪਰੇ ਆਦਿ ਹਾਜ਼ਰੀ ਵੱਲ ਮੁੜਦੀ ਹੈ।',
   'ਤਰਕ ਬਿਤਰਕਣਿ remains lexically unsettled here. Harbans Singh glosses the second member as removing, but the noun in his small printed gloss cannot be confidently resolved from the inspected scan; Sardara offers no local arth. The draft consequently does not invent a logical-debate reading or identify a present-day group as its object. The clear purity, heat, chanting and weapon clauses are explained, while this precise lexical issue is left visible for qualified review.',
   'ਤਰਕ ਬਿਤਰਕਣਿ ਦਾ ਸ਼ਬਦੀ ਅਰਥ ਇੱਥੇ ਅਣਸੁਲਝਿਆ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦੂਜੇ ਪਦ ਦਾ ਦੂਰ ਕਰਨਾ ਅਰਥ ਦਿੰਦੇ ਹਨ, ਪਰ ਉਨ੍ਹਾਂ ਦੇ ਛੋਟੇ ਛਪੇ ਪਦਾਰਥ ਦਾ ਨਾਂਵ ਵੇਖੇ ਸਕੈਨ ਤੋਂ ਭਰੋਸੇ ਨਾਲ ਨਹੀਂ ਪੜ੍ਹਿਆ ਜਾ ਸਕਿਆ; ਸਰਦਾਰਾ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਇਸ ਲਈ ਖਰੜਾ ਤਰਕ-ਵਿਵਾਦ ਵਾਲਾ ਅਰਥ ਨਹੀਂ ਘੜਦਾ ਅਤੇ ਕਿਸੇ ਅੱਜ ਦੇ ਭਾਈਚਾਰੇ ਨੂੰ ਉਸ ਦਾ ਕਰਮ ਨਹੀਂ ਬਣਾਉਂਦਾ। ਸਪਸ਼ਟ ਸੁੱਧਤਾ, ਤਪਸ਼, ਜਪ ਅਤੇ ਸ਼ਸਤ੍ਰ ਵਾਲੇ ਉਪਵਾਕ ਖੋਲ੍ਹੇ ਹਨ; ਇਹ ਖ਼ਾਸ ਸ਼ਬਦੀ ਸਵਾਲ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਦਿੱਸਦਾ ਰੱਖਿਆ ਹੈ।')

ch(221,'Swift eyes, weapons and named victories','ਚੰਚਲ ਨੈਣ, ਸ਼ਸਤ੍ਰ ਅਤੇ ਨਾਂਵਾਲੀਆਂ ਜਿੱਤਾਂ',
   'The battle portrait moves quickly: shining eyes, serpent-like locks, a swift horse, sharp arrows, a whip and an axe. The refrain praises victory over Raktasur and Sumbh.',
   'ਜੁੱਧਕ ਚਿੱਤਰ ਤੇਜ਼ੀ ਨਾਲ ਚਲਦਾ ਹੈ: ਚਮਕਦੇ ਨੈਣ, ਸੱਪ ਵਰਗੀਆਂ ਜ਼ੁਲਫ਼ਾਂ, ਤੇਜ਼ ਘੋੜੀ, ਤਿੱਖੇ ਤੀਰ, ਕੋਰੜਾ ਅਤੇ ਕੁਹਾੜਾ। ਟੇਕ ਰਕਤਾਸੁਰ ਅਤੇ ਸੁੰਭ ਉੱਤੇ ਜਿੱਤ ਦੀ ਉਸਤਤ ਕਰਦੀ ਹੈ।',
   'Chanchala chakhangi and alak bhujangi bring movement to eyes and hair. Harbans Singh explains turangan as a mare and tichh sare as sharp arrows. The hand holds whip and axe, while the same row returns to rescue from hell and uplift of the lowly.',
   'ਚੰਚਲਾ ਚਖੰਗੀ ਅਤੇ ਅਲਕ ਭੁਜੰਗੀ ਨੈਣਾਂ ਤੇ ਵਾਲਾਂ ਵਿੱਚ ਗਤੀ ਲਿਆਉਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਤੁਰੰਗਣਿ ਨੂੰ ਘੋੜੀ ਅਤੇ ਤਿਛ ਸਰੇ ਨੂੰ ਤਿੱਖੇ ਤੀਰ ਕਰਦੇ ਹਨ। ਹੱਥ ਵਿੱਚ ਕੋਰੜਾ ਤੇ ਕੁਹਾੜਾ ਹੈ; ਉਸੇ ਪੰਕਤੀ ਵਿੱਚ ਫਿਰ ਨਰਕ ਤੋਂ ਬਚਾਉਣਾ ਅਤੇ ਅਧਮ ਨੂੰ ਉਠਾਉਣਾ ਹੈ।',
   'Lightning and a lion-like waist intensify the figure’s beauty and force, alongside fearlessness and a fierce account. The final row names Raktasur, then twice names Sumbh in the pinned wording. Both occurrences remain part of the explanation of the actual source.',
   'ਬਿਜਲੀ ਅਤੇ ਸ਼ੇਰ ਵਰਗਾ ਲੱਕ ਸਰੂਪ ਦੀ ਛਬਿ ਅਤੇ ਬਲ ਵਧਾਉਂਦੇ ਹਨ; ਨਾਲ ਨਿਡਰਤਾ ਅਤੇ ਕ੍ਰੂਰ ਕਥਾ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਰਕਤਾਸੁਰ ਪਿੱਛੋਂ ਮੂਲ ਲਿਖਤ ਵਿੱਚ ਦੋ ਵਾਰ ਸੁੰਭ ਲੈਂਦੀ ਹੈ। ਦੋਵੇਂ ਮੌਜੂਦਗੀਆਂ ਅਸਲ ਸਰੋਤ ਦੀ ਵਿਆਖਿਆ ਵਿੱਚ ਰੱਖੀਆਂ ਹਨ।',
   'The pinned refrain has ਸੁੰਭ ਚਕ੍ਰਤਨਿ, ਸੁੰਭ ਮਥੇ. Harbans Singh and Sardara Singh instead print ਨਿਸੁੰਭ in the second position. Their Sumbh–Nisumbh pairing may explain the expected mythic allusion, but it does not authorize correcting the pinned repetition. Harbans’s glosses illuminate the moving battle portrait; Sardara’s print is only a textual witness here. The exact name difference is left visible for textual review.',
   'ਮੂਲ ਟੇਕ ਸੁੰਭ ਚਕ੍ਰਤਨਿ, ਸੁੰਭ ਮਥੇ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੂਜੇ ਸਥਾਨ ਉੱਤੇ ਨਿਸੁੰਭ ਛਾਪਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਸੁੰਭ–ਨਿਸੁੰਭ ਜੋੜ ਉਮੀਦ ਕੀਤੇ ਮਿਥਕ ਸੰਕੇਤ ਨੂੰ ਸਮਝਾ ਸਕਦਾ ਹੈ, ਪਰ ਮੂਲ ਦੁਹਰਾਵਾ ਸੋਧਣ ਦੀ ਆਗਿਆ ਨਹੀਂ ਦਿੰਦਾ। ਹਰਬੰਸ ਦੇ ਅਰਥ ਚਲਦੇ ਜੁੱਧਕ ਚਿੱਤਰ ਨੂੰ ਖੋਲ੍ਹਦੇ ਹਨ; ਸਰਦਾਰਾ ਦੀ ਛਪਾਈ ਇੱਥੇ ਪਾਠ ਦਾ ਹੀ ਗਵਾਹ ਹੈ। ਨਾਂ ਦਾ ਇਹ ਸਹੀ ਫ਼ਰਕ ਪਾਠਕ ਸਮੀਖਿਆ ਲਈ ਦਿੱਸਦਾ ਹੈ।')

ch(222,'Lotus eyes and the removal of distress','ਕਮਲ-ਨੈਣ ਅਤੇ ਚਿੰਤਾ ਦਾ ਹਟਣਾ',
   'Lotus-like eyes, a lightning smile and a parrot-like nose form an adorned battle portrait. The same figure removes distress, wears armour and destroys the wicked.',
   'ਕਮਲ ਵਰਗੇ ਨੈਣ, ਬਿਜਲੀ ਵਰਗੀ ਮੁਸਕਾਨ ਅਤੇ ਤੋਤੇ ਵਰਗਾ ਨੱਕ ਸਜਿਆ ਜੁੱਧਕ ਚਿੱਤਰ ਬਣਾਉਂਦੇ ਹਨ। ਉਹੀ ਸਰੂਪ ਚਿੰਤਾ ਹਟਾਉਂਦਾ, ਕਵਚ ਪਹਿਨਦਾ ਅਤੇ ਦੁਸ਼ਟਾਂ ਦਾ ਨਾਸ ਕਰਦਾ ਹੈ।',
   'The opening combines baraj bilochan, lotus eyes, with britan bimochan, relief from worry and tightened armour. The next row adds the bright smile, the nose comparison and good disposition or attire, before returning to the devouring of the wicked.',
   'ਸ਼ੁਰੂ ਬਾਰਜ ਬਿਲੋਚਨਿ, ਕਮਲ-ਨੈਣ, ਨੂੰ ਬ੍ਰਿਤਨ ਬਿਮੋਚਨਿ, ਸੋਚ ਹਟਾਉਣ ਅਤੇ ਕੱਸੇ ਕਵਚ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਚਮਕਦਾ ਹਾਸਾ, ਨੱਕ ਦੀ ਉਪਮਾ ਅਤੇ ਚੰਗੀ ਬ੍ਰਿਤੀ ਜਾਂ ਪੁਸ਼ਾਕ ਜੋੜ ਕੇ ਦੁਸ਼ਟਾਂ ਨੂੰ ਗ੍ਰਸਣ ਵੱਲ ਮੁੜਦੀ ਹੈ।',
   'Beautiful, lively limbs, a connection with the Vedas and a swift horse lead back to cutting down asuras. The refrain names Mahishasur again and joins the primal, beginningless and unfathomable qualities. Bodily description and transcendent praise remain side by side.',
   'ਚੰਚਲ ਸੁੰਦਰ ਅੰਗ, ਵੇਦਾਂ ਨਾਲ ਪ੍ਰਸੰਗ ਅਤੇ ਤੇਜ਼ ਘੋੜੀ ਅਸੁਰਾਂ ਨੂੰ ਖੰਡਣ ਵੱਲ ਲੈ ਜਾਂਦੇ ਹਨ। ਟੇਕ ਫਿਰ ਮਹਿਖਾਸੁਰ ਲੈਂਦੀ ਅਤੇ ਆਦਿ, ਅਨਾਦਿ ਤੇ ਅਗਾਧ ਗੁਣ ਜੋੜਦੀ ਹੈ। ਦੇਹੀ ਵਰਣਨ ਅਤੇ ਹੱਦਾਂ ਤੋਂ ਪਰੇ ਉਸਤਤ ਨਾਲ-ਨਾਲ ਹਨ।',
   'Harbans Singh’s padarth identifies britan as a daitya, but his running arth explains the corresponding expression as removing sadness. Both local readings are reported; the following ਸੋਚ clause independently supports the distress theme. His ਸੁਕ ਸਰ ਨਾਸੇ gloss describes a parrot-like nose, so ਨਾਸੇ is not automatically destruction. The pinned ਪ੍ਰਅੰਗੀ differs from his ਪ੍ਰਿਅੰਗੀ. Sardara supplies no arth that settles these differences.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਪਦਾਰਥ ਬ੍ਰਿਤਨ ਨੂੰ ਦੈਤ ਕਹਿੰਦਾ ਹੈ, ਪਰ ਚੱਲਦਾ ਅਰਥ ਉਸ ਪਦ ਨੂੰ ਉਦਾਸੀ ਹਟਾਉਣਾ ਕਰਦਾ ਹੈ। ਦੋਵੇਂ ਸਥਾਨਕ ਪੜ੍ਹਤਾਂ ਦੱਸੀਆਂ ਹਨ; ਅਗਲਾ ਸੋਚ ਉਪਵਾਕ ਆਪਣੇ ਤੌਰ ਉੱਤੇ ਚਿੰਤਾ ਦਾ ਵਿਸ਼ਾ ਪੱਕਾ ਕਰਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦਾ ਸੁਕ ਸਰ ਨਾਸੇ ਅਰਥ ਤੋਤੇ ਵਰਗਾ ਨੱਕ ਹੈ, ਇਸ ਲਈ ਨਾਸੇ ਹਮੇਸ਼ਾ ਨਾਸ ਕਰਨਾ ਨਹੀਂ। ਮੂਲ ਪ੍ਰਅੰਗੀ ਉਨ੍ਹਾਂ ਦੇ ਪ੍ਰਿਅੰਗੀ ਤੋਂ ਵੱਖ ਹੈ। ਸਰਦਾਰਾ ਕੋਈ ਅਜਿਹਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ ਜੋ ਇਹ ਫ਼ਰਕ ਸੁਲਝਾਵੇ।')

ch(223,'The bells’ sweetness and the battle’s heat','ਘੰਟੀਆਂ ਦੀ ਮਿਠਾਸ ਅਤੇ ਜੁੱਧ ਦਾ ਤਾਪ',
   'Ringing bells drive away fear and delusion, and their sweetness outdoes the cuckoo. The stanza then returns to burning hostile armies and standing firm in a raging battle.',
   'ਵੱਜਦੀਆਂ ਘੰਟੀਆਂ ਡਰ ਅਤੇ ਭਰਮ ਭਜਾਉਂਦੀਆਂ ਹਨ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀ ਮਿਠਾਸ ਕੋਇਲ ਨੂੰ ਵੀ ਲਜਾਉਂਦੀ ਹੈ। ਫਿਰ ਛੰਦ ਵੈਰੀ ਦਲਾਂ ਨੂੰ ਸਾੜਨ ਅਤੇ ਭੜਕੇ ਜੁੱਧ ਵਿੱਚ ਡਟਣ ਵੱਲ ਮੁੜਦਾ ਹੈ।',
   'The first two rows attend to sound: run jhun is heard, fear flees, and the cuckoo is surpassed by sweetness. The removal of kilbikh, wrongdoing, and the arising of peace in the heart give this sound an inward effect within the poem.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਧੁਨੀ ਵੱਲ ਧਿਆਨ ਦਿੰਦੀਆਂ ਹਨ: ਰੁਣ ਝੁਣ ਸੁਣੀ ਜਾਂਦੀ, ਭੈ ਭੱਜਦਾ ਅਤੇ ਮਿਠਾਸ ਅੱਗੇ ਕੋਇਲ ਪਿੱਛੇ ਰਹਿੰਦੀ ਹੈ। ਕਿਲਬਿਖ, ਪਾਪ, ਹਟਣਾ ਅਤੇ ਹਿਰਦੇ ਵਿੱਚ ਸੁਖ ਉੱਭਰਨਾ ਇਸ ਧੁਨੀ ਦਾ ਕਾਵਿ ਵਿੱਚ ਅੰਦਰਲਾ ਅਸਰ ਦੱਸਦੇ ਹਨ।',
   'The third row returns to hostile forces being burned. Harbans Singh reads ਮਨ ਤਨ ਰਿੱਝੈ here as the enemies’ mind and body being crushed or tormented; the battle context differs from the pleasant sense a reader might expect from the same sound elsewhere. The ending invokes Chand’s defeat and the primal guiding light.',
   'ਤੀਜੀ ਪੰਕਤੀ ਵੈਰੀ ਦਲ ਸਾੜਨ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਮਨ ਤਨ ਰਿੱਝੈ ਨੂੰ ਵੈਰੀਆਂ ਦੇ ਮਨ-ਤਨ ਮਥੇ ਜਾਂ ਦੁਖੀ ਹੋਣ ਵਜੋਂ ਲੈਂਦੇ ਹਨ; ਜੰਗ ਦਾ ਸੰਦਰਭ ਉਸ ਸੁਖਦ ਅਰਥ ਤੋਂ ਵੱਖ ਹੈ ਜੋ ਇਹ ਧੁਨੀ ਹੋਰ ਥਾਂ ਯਾਦ ਕਰਾਵੇ। ਅੰਤ ਚੰਡ ਦੀ ਹਾਰ ਅਤੇ ਆਦਿ ਪ੍ਰਕਾਸ਼ ਦਾ ਸੰਬੋਧਨ ਕਰਦਾ ਹੈ।',
   'Sweetness and severity are structured as two effects of one praised power. The local interpretation of ਰਿੱਝੈ is attributed specifically to Harbans Singh, not imported from a devotional pleasure formula. Sardara has no local explanation of it. Keeping the change in affected subject visible—the heart receiving peace, then hostile armies under assault—prevents those different clauses from being flattened into one emotional summary.',
   'ਮਿਠਾਸ ਅਤੇ ਤੀਬਰਤਾ ਇੱਕੋ ਉਸਤਤ ਕੀਤੀ ਸ਼ਕਤੀ ਦੇ ਦੋ ਅਸਰਾਂ ਵਜੋਂ ਬਣੀਆਂ ਹਨ। ਰਿੱਝੈ ਦੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਖ਼ਾਸ ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਹੈ; ਭਗਤੀ ਦੇ ਪ੍ਰਸੰਨਤਾ ਵਾਲੇ ਸੂਤਰ ਤੋਂ ਨਹੀਂ ਲਈ। ਸਰਦਾਰਾ ਇਸ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਅਸਰ ਸਹਿਣ ਵਾਲੇ ਦਾ ਬਦਲਣਾ ਦਿੱਸਦਾ ਰੱਖਣ ਨਾਲ—ਪਹਿਲਾਂ ਸੁਖ ਪਾਉਂਦਾ ਹਿਰਦਾ, ਫਿਰ ਵਾਰ ਹੇਠ ਵੈਰੀ ਦਲ—ਵੱਖ ਉਪਵਾਕ ਇੱਕੋ ਭਾਵਕ ਸਾਰ ਨਹੀਂ ਬਣਦੇ।')

ch(224,'Conflict, restraint and the destruction of dissolution','ਵਿਰੋਧ, ਰੋਕ ਅਤੇ ਪ੍ਰਲੈ ਦਾ ਨਾਸ',
   'Sword-battle and opposition to the wicked are joined to restraint of anger. The praise reaches a paradoxical height: the destroyer of the world is also described as overcoming dissolution itself.',
   'ਤਲਵਾਰ ਦੇ ਜੁੱਧ ਅਤੇ ਦੁਸ਼ਟ-ਵਿਰੋਧ ਨਾਲ ਕ੍ਰੋਧ ਦੀ ਰੋਕ ਜੁੜਦੀ ਹੈ। ਉਸਤਤ ਇੱਕ ਉਲਟ-ਮੇਲ ਤੱਕ ਜਾਂਦੀ ਹੈ: ਜਗਤ ਦਾ ਸੰਹਾਰ ਕਰਨ ਵਾਲੀ ਪ੍ਰਲੈ ਨੂੰ ਵੀ ਮਿਟਾਉਣ ਵਾਲੀ ਕਹੀ ਹੈ।',
   'Chachari prajodhan places the address in weapon-conflict, followed by opposition to wrongdoing and ros arodhan, checking anger. Dhumralochan’s defeat then stands beside pralai prajunsan and destruction of the world, with pure understanding still named.',
   'ਚਾਚਰੀ ਪ੍ਰਜੋਧਨ ਸੰਬੋਧਨ ਨੂੰ ਸ਼ਸਤ੍ਰ-ਜੁੱਧ ਵਿੱਚ ਰੱਖਦਾ ਹੈ; ਪਿੱਛੋਂ ਦੁਸ਼ਟ-ਵਿਰੋਧ ਅਤੇ ਰੋਸ ਅਰੋਧਨ, ਕ੍ਰੋਧ ਨੂੰ ਰੋਕਣਾ, ਹੈ। ਫਿਰ ਧੂਮ੍ਰਲੋਚਨ ਦੀ ਹਾਰ ਪ੍ਰਲੈ ਪ੍ਰਜੁੰਸਨ ਅਤੇ ਜਗਤ ਦੇ ਨਾਸ ਨਾਲ ਹੈ, ਨਾਲ ਸੁੱਧ ਮਤਿ ਦਾ ਨਾਂ ਵੀ ਰਹਿੰਦਾ ਹੈ।',
   'Jalpa jayanti introduces another name or epithet before the crushing of enemies, burning of the wicked and firmness of resolve. The refrain returns to the primal and unfathomable course. The movement exceeds a single named battlefield by addressing the ending of worlds.',
   'ਜਾਲਪਾ ਜਯੰਤੀ ਵੈਰੀ ਮਥਣ, ਦੁਸ਼ਟ ਸਾੜਨ ਅਤੇ ਗਾੜ੍ਹ ਮਤਿ ਤੋਂ ਪਹਿਲਾਂ ਹੋਰ ਨਾਂ ਜਾਂ ਵਿਸ਼ੇਸ਼ਣ ਲਿਆਉਂਦਾ ਹੈ। ਟੇਕ ਆਦਿ ਅਤੇ ਅਗਾਧ ਗਤੀ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਲੋਕਾਂ ਦੇ ਅੰਤ ਨੂੰ ਸੰਬੋਧ ਕੇ ਚਾਲ ਕਿਸੇ ਇੱਕ ਜੰਗ-ਭੂਮੀ ਤੋਂ ਵੱਡੀ ਹੋ ਜਾਂਦੀ ਹੈ।',
   'Harbans Singh explains pralai prajunsan as destroying dissolution, so the phrase should not be reduced to merely causing a flood or catastrophe. His padarth identifies Jalpa with Chandi, while the running explanation also uses the language of a speech-goddess. These remain named interpretive descriptions, not a new identification invented by this lesson. Sardara’s decision to withhold arth leaves the theological relation open for qualified consideration.',
   'ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਲੈ ਪ੍ਰਜੁੰਸਨ ਨੂੰ ਪ੍ਰਲੈ ਦਾ ਨਾਸ ਕਰਨਾ ਕਰਦੇ ਹਨ; ਇਸ ਨੂੰ ਨਿਰਾ ਹੜ੍ਹ ਜਾਂ ਆਫ਼ਤ ਲਿਆਉਣਾ ਨਹੀਂ ਘਟਾਉਣਾ। ਉਨ੍ਹਾਂ ਦਾ ਪਦਾਰਥ ਜਾਲਪਾ ਨੂੰ ਚੰਡੀ ਨਾਲ ਪਛਾਣਦਾ ਹੈ, ਜਦਕਿ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਬਾਣੀ-ਦੇਵੀ ਦੀ ਬੋਲੀ ਵੀ ਆਉਂਦੀ ਹੈ। ਇਹ ਨਾਂ-ਸਹਿਤ ਵਿਆਖਿਆਵਾਂ ਹਨ, ਇਸ ਪਾਠ ਦੀ ਘੜੀ ਨਵੀਂ ਪਛਾਣ ਨਹੀਂ। ਸਰਦਾਰਾ ਦਾ ਅਰਥ ਨਾ ਦੇਣਾ ਧਾਰਮਿਕ ਸਬੰਧ ਨੂੰ ਯੋਗ ਵਿਚਾਰ ਲਈ ਖੁੱਲ੍ਹਾ ਰੱਖਦਾ ਹੈ।')

ch(225,'Warrior appearance and freedom from bodily limits','ਜੋਧਾ ਰੂਪ ਅਤੇ ਦੇਹੀ ਹੱਦ ਤੋਂ ਰਹਿਤਤਾ',
   'A warrior-bearing figure is praised as fearless, unbroken and beyond a body. The same power defeats asuras, nourishes devas and humans, destroys the world and brings creation into being.',
   'ਜੋਧਾ ਰੂਪ ਵਾਲੀ ਸ਼ਕਤੀ ਨਿਡਰ, ਅਟੁੱਟ ਅਤੇ ਦੇਹ ਤੋਂ ਪਰੇ ਕਹੀ ਹੈ। ਉਹੀ ਅਸੁਰ ਹਰਾਉਂਦੀ, ਦੇਵਤਿਆਂ ਅਤੇ ਮਨੁੱਖਾਂ ਨੂੰ ਪਾਲਦੀ, ਜਗਤ ਦਾ ਸੰਹਾਰ ਕਰਦੀ ਅਤੇ ਸ੍ਰਿਸ਼ਟੀ ਰਚਦੀ ਹੈ।',
   'Khatrian khatangi combines warrior identity imagery with arrow-bearing. Abhai, abhangi and anangi immediately refuse fear, breakage and confinement to a body. The next row names Briralachh and Chhachhur as defeated adversaries and intensifies the radiant force.',
   'ਖਤ੍ਰੀਆਣ ਖਤੰਗੀ ਜੋਧਾ-ਪਛਾਣ ਦਾ ਬਿੰਬ ਅਤੇ ਤੀਰ ਧਾਰਨਾ ਜੋੜਦਾ ਹੈ। ਅਭੈ, ਅਭੰਗੀ ਅਤੇ ਅਨੰਗੀ ਤੁਰੰਤ ਡਰ, ਟੁੱਟਣ ਅਤੇ ਦੇਹ ਵਿੱਚ ਬੱਝਣ ਨੂੰ ਨਕਾਰਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਬ੍ਰਿੜਲਾਛ ਅਤੇ ਚਛੁਰ ਨੂੰ ਹਾਰੇ ਵਿਰੋਧੀ ਲੈਂਦੀ ਅਤੇ ਪ੍ਰਚੰਡ ਤੇਜ ਵਧਾਉਂਦੀ ਹੈ।',
   'The third row turns toward nurture: devas and humans are sustained, the fallen raised, the wicked removed and affliction taken away. The refrain adds the paired capacities to dissolve the world and create it. Creation and destruction belong to the same field of praise.',
   'ਤੀਜੀ ਪੰਕਤੀ ਪਾਲਣਾ ਵੱਲ ਮੁੜਦੀ ਹੈ: ਦੇਵਤੇ ਅਤੇ ਮਨੁੱਖ ਪਾਲੇ ਜਾਂਦੇ, ਪਤਿਤ ਉਠਾਏ ਜਾਂਦੇ, ਦੁਸ਼ਟ ਹਟਦੇ ਅਤੇ ਦੋਖ ਦੂਰ ਹੁੰਦੇ ਹਨ। ਟੇਕ ਜਗਤ ਮਿਟਾਉਣ ਅਤੇ ਰਚਣ ਦੀਆਂ ਜੋੜੀਆਂ ਸ਼ਕਤੀਆਂ ਜੋੜਦੀ ਹੈ। ਰਚਨਾ ਅਤੇ ਸੰਹਾਰ ਇੱਕੋ ਉਸਤਤ ਦੇ ਖੇਤਰ ਵਿੱਚ ਹਨ।',
   'Harbans Singh’s local reading of khatrian gives a warrior-caste appearance, but the adjoining anangi prevents that image from becoming a literal genealogy of the Divine. His running arth treats Chhachhur as the adversary here; an isolated unusual padarth must not replace the clear battle clause. Sardara provides no local lexical explanation. The stanza’s force lies in keeping embodied warrior imagery beside explicit freedom from embodiment.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਸਥਾਨਕ ਖਤ੍ਰੀਆਣ ਪੜ੍ਹਤ ਖੱਤਰੀ-ਜੋਧਾ ਰੂਪ ਦਿੰਦੀ ਹੈ, ਪਰ ਨਾਲ ਅਨੰਗੀ ਇਸ ਬਿੰਬ ਨੂੰ ਪ੍ਰਭੂ ਦੀ ਸ਼ਾਬਦਿਕ ਵੰਸ਼ਾਵਲੀ ਨਹੀਂ ਬਣਨ ਦਿੰਦਾ। ਉਨ੍ਹਾਂ ਦਾ ਚੱਲਦਾ ਅਰਥ ਇੱਥੇ ਚਛੁਰ ਨੂੰ ਵਿਰੋਧੀ ਲੈਂਦਾ ਹੈ; ਇਕੱਲਾ ਅਨੋਖਾ ਪਦਾਰਥ ਸਪਸ਼ਟ ਜੰਗੀ ਉਪਵਾਕ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਣਾ ਚਾਹੀਦਾ। ਸਰਦਾਰਾ ਸਥਾਨਕ ਸ਼ਬਦੀ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਛੰਦ ਦੀ ਤਾਕਤ ਦੇਹਧਾਰੀ ਜੋਧਾ-ਬਿੰਬ ਅਤੇ ਦੇਹ ਤੋਂ ਸਪਸ਼ਟ ਸੁਤੰਤਰਤਾ ਇਕੱਠੇ ਰੱਖਣ ਵਿੱਚ ਹੈ।')

ch(226,'Radiant beauty, eight weapons and refuge','ਤੇਜਸਵੀ ਛਬਿ, ਅੱਠ ਸ਼ਸਤ੍ਰ ਅਤੇ ਪਨਾਹ',
   'Lightning-like brilliance and a finely raised nose introduce the figure’s beauty. Arrow-rain and eight weapons express force, while keeping a promise and sheltering saints express dependable protection.',
   'ਬਿਜਲੀ ਵਰਗਾ ਤੇਜ ਅਤੇ ਉੱਚਾ ਸੁੰਦਰ ਨੱਕ ਸਰੂਪ ਦੀ ਛਬਿ ਦੱਸਦੇ ਹਨ। ਤੀਰ-ਵਰਖਾ ਅਤੇ ਅੱਠ ਸ਼ਸਤ੍ਰ ਬਲ ਦੱਸਦੇ ਹਨ; ਬਚਨ ਨਿਭਾਉਣਾ ਅਤੇ ਸੰਤਾਂ ਨੂੰ ਪਨਾਹ ਦੇਣਾ ਭਰੋਸੇਯੋਗ ਰੱਖਿਆ ਦੱਸਦੇ ਹਨ।',
   'Harbans Singh reads ਉਨਤਨ ਨਾਸੇ as an elevated or long nose. It occurs between lightning and radiant light, with unequalled strength following. The second row turns to the attack on daityas, raining arrows, the fall of wicked foes and the lower realm.',
   'ਹਰਬੰਸ ਸਿੰਘ ਉਨਤਨ ਨਾਸੇ ਨੂੰ ਉੱਚਾ ਜਾਂ ਲੰਮਾ ਨੱਕ ਕਰਦੇ ਹਨ। ਇਹ ਬਿਜਲੀ ਅਤੇ ਜੋਤਿ ਦੇ ਪ੍ਰਕਾਸ਼ ਵਿਚਕਾਰ ਹੈ, ਪਿੱਛੋਂ ਅਤੁਲ ਬਲ ਹੈ। ਦੂਜੀ ਪੰਕਤੀ ਦੈਤਾਂ ਉੱਤੇ ਵਾਰ, ਤੀਰਾਂ ਦੀ ਵਰਖਾ, ਦੁਸ਼ਟਾਂ ਦੇ ਡਿੱਗਣ ਅਤੇ ਹੇਠਲੇ ਲੋਕ ਵੱਲ ਮੁੜਦੀ ਹੈ।',
   'Eight weapons are borne, the spoken commitment is fulfilled, and saints receive refuge. The hidden course returns in the same row. The refrain continues to acclaim Mahishasur’s defeat and the primal, beginningless, fathomless nature.',
   'ਅੱਠ ਸ਼ਸਤ੍ਰ ਧਾਰੇ ਹਨ, ਦਿੱਤਾ ਬਚਨ ਨਿਭਾਇਆ ਅਤੇ ਸੰਤਾਂ ਨੂੰ ਪਨਾਹ ਦਿੱਤੀ ਹੈ। ਉਸੇ ਪੰਕਤੀ ਵਿੱਚ ਗੁਪਤ ਗਤੀ ਮੁੜਦੀ ਹੈ। ਟੇਕ ਮਹਿਖਾਸੁਰ ਦੀ ਹਾਰ ਅਤੇ ਆਦਿ, ਅਨਾਦਿ, ਅਗਾਧ ਬ੍ਰਿਤੀ ਦੀ ਜੈ ਜਾਰੀ ਰੱਖਦੀ ਹੈ।',
   'This is a clear case where a recurrent sound must not receive a mechanical gloss: ਨਾਸੇ describes the nose in Harbans Singh’s local explanation, not destruction of lofty people or pride. The turn toward bol nibahan and sant panahan then sets beauty and armament within a protection theme. Sardara’s printed verse cannot be cited as an independent explanation because his note withholds arth for the whole sequence.',
   'ਇਹ ਸਾਫ਼ ਮਿਸਾਲ ਹੈ ਕਿ ਦੁਹਰਾਈ ਧੁਨੀ ਨੂੰ ਮਸ਼ੀਨੀ ਅਰਥ ਨਹੀਂ ਲਗਾਉਣਾ: ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਵਿੱਚ ਨਾਸੇ ਨੱਕ ਹੈ, ਉੱਚੇ ਲੋਕਾਂ ਜਾਂ ਹੰਕਾਰ ਦਾ ਨਾਸ ਨਹੀਂ। ਫਿਰ ਬੋਲ ਨਿਬਾਹਣਿ ਅਤੇ ਸੰਤ ਪਨਾਹਣਿ ਵੱਲ ਮੋੜ ਛਬਿ ਅਤੇ ਸ਼ਸਤ੍ਰਾਂ ਨੂੰ ਰੱਖਿਆ ਦੇ ਵਿਸ਼ੇ ਵਿੱਚ ਰੱਖਦਾ ਹੈ। ਸਰਦਾਰਾ ਦਾ ਛਪਿਆ ਪਦ ਵੱਖਰੀ ਵਿਆਖਿਆ ਵਜੋਂ ਨਹੀਂ ਦਿੱਤਾ ਜਾ ਸਕਦਾ, ਕਿਉਂਕਿ ਉਨ੍ਹਾਂ ਦਾ ਨੋਟ ਸਾਰੀ ਲੜੀ ਦੇ ਅਰਥ ਰੋਕਦਾ ਹੈ।')

ch(227,'Protection, humility and the saintly','ਰੱਖਿਆ, ਨਿਮਰਤਾ ਅਤੇ ਸਾਧ ਜਨ',
   'The praised power consumes pain and fault, protects servants and appears before the saintly. Pride and hostile forces are broken, while the saints are given assurance.',
   'ਉਸਤਤ ਕੀਤੀ ਸ਼ਕਤੀ ਦੁੱਖ-ਦੋਖ ਖਾਂਦੀ, ਸੇਵਕ ਰੱਖਦੀ ਅਤੇ ਸੰਤਾਂ ਅੱਗੇ ਪ੍ਰਗਟ ਹੁੰਦੀ ਹੈ। ਹੰਕਾਰ ਅਤੇ ਵੈਰੀ ਬਲ ਟੁੱਟਦੇ ਹਨ, ਜਦਕਿ ਸੰਤਾਂ ਨੂੰ ਜ਼ਾਮਨੀ ਮਿਲਦੀ ਹੈ।',
   'The opening unites relief of suffering, protection of servants, appearance to saints and pure arrows. Harbans Singh explains sarang here as a sword, paired with armour; the row then describes burning the wicked, moving through enemy ranks and removing fault.',
   'ਸ਼ੁਰੂ ਦੁੱਖ ਹਟਾਉਣਾ, ਸੇਵਕ-ਰੱਖਿਆ, ਸੰਤਾਂ ਅੱਗੇ ਪ੍ਰਗਟਤਾ ਅਤੇ ਸੁੱਧ ਤੀਰ ਇਕੱਠੇ ਕਰਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਸਾਰੰਗ ਨੂੰ ਤਲਵਾਰ ਕਰਦੇ ਹਨ, ਨਾਲ ਕਵਚ ਹੈ; ਫਿਰ ਦੁਸ਼ਟ ਸਾੜਨਾ, ਵੈਰੀ ਦਲਾਂ ਵਿੱਚ ਗਾਹ ਪਾਉਣਾ ਅਤੇ ਦੋਖ ਹਟਾਉਣਾ ਹੈ।',
   'The third row moves from the crushing of pride to immeasurability and assurance for saints. The ending joins victory over Mahishasur to saadh pradachhan and the defeat of wickedness. Harbans Singh reads pradachhan as circumambulation of the saintly.',
   'ਤੀਜੀ ਪੰਕਤੀ ਹੰਕਾਰ ਦੇ ਨਾਸ ਤੋਂ ਅਤੁਲਤਾ ਅਤੇ ਸੰਤਾਂ ਦੀ ਜ਼ਾਮਨੀ ਵੱਲ ਜਾਂਦੀ ਹੈ। ਅੰਤ ਮਹਿਖਾਸੁਰ ਉੱਤੇ ਜਿੱਤ ਨੂੰ ਸਾਧ ਪ੍ਰਦਛਨ ਅਤੇ ਦੁਸ਼ਟ ਦੀ ਹਾਰ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਦਛਨ ਨੂੰ ਸਾਧ ਜਨਾਂ ਦੀ ਪਰਿਕ੍ਰਮਾ ਕਰਨਾ ਲੈਂਦੇ ਹਨ।',
   'The circumambulation reading is striking because it sets deference beside martial supremacy. It is explicitly Harbans Singh’s local gloss, rather than a silently substituted general protection formula. The sword meaning of sarang likewise belongs to this context and must not automatically be carried elsewhere. Sardara leaves these words unexplained. Together, the attributed readings show how this stanza’s humility and refuge differ from a simple display of superiority.',
   'ਪਰਿਕ੍ਰਮਾ ਵਾਲੀ ਪੜ੍ਹਤ ਖ਼ਾਸ ਹੈ ਕਿਉਂਕਿ ਉਹ ਜੁੱਧਕ ਸਰਬਲਤਾ ਨਾਲ ਆਦਰ ਵਿੱਚ ਝੁਕਣਾ ਰੱਖਦੀ ਹੈ। ਇਹ ਸਪਸ਼ਟ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਅਰਥ ਹੈ, ਚੁੱਪਚਾਪ ਲਾਇਆ ਆਮ ਰੱਖਿਆ-ਸੂਤਰ ਨਹੀਂ। ਸਾਰੰਗ ਦਾ ਤਲਵਾਰ ਅਰਥ ਵੀ ਇਸ ਸੰਦਰਭ ਦਾ ਹੈ; ਹਰ ਥਾਂ ਨਹੀਂ ਲਿਜਾਣਾ। ਸਰਦਾਰਾ ਇਹ ਪਦ ਨਹੀਂ ਖੋਲ੍ਹਦੇ। ਨਾਂ-ਸਹਿਤ ਪੜ੍ਹਤਾਂ ਨਾਲ ਛੰਦ ਦੀ ਨਿਮਰਤਾ ਅਤੇ ਪਨਾਹ ਨਿਰੇ ਵਡੱਪਣ ਦੇ ਪ੍ਰਦਰਸ਼ਨ ਤੋਂ ਵੱਖ ਸਮਝ ਆਉਂਦੀਆਂ ਹਨ।')

ch(228,'The cause of causes amid sound and light','ਧੁਨੀ ਅਤੇ ਚਾਨਣ ਵਿੱਚ ਕਾਰਨਾਂ ਦਾ ਕਾਰਨ',
   'The power praised as the cause behind causes breaks pride and surpasses brilliance. Eight weapons, lightning, drums, animal roar and moving arms make that force vividly present.',
   'ਕਾਰਨਾਂ ਦੇ ਪਿੱਛੇ ਕਾਰਨ ਵਜੋਂ ਉਸਤਤ ਕੀਤੀ ਸ਼ਕਤੀ ਹੰਕਾਰ ਤੋੜਦੀ ਅਤੇ ਜੋਤਾਂ ਦੇ ਤੇਜ ਨੂੰ ਪਾਰ ਕਰਦੀ ਹੈ। ਅੱਠ ਸ਼ਸਤ੍ਰ, ਬਿਜਲੀ, ਡੁਕਡੁਕੀ, ਪਸ਼ੂ ਦੀ ਗਰਜ ਅਤੇ ਫਰਕਦੀਆਂ ਬਾਹਾਂ ਉਸ ਬਲ ਨੂੰ ਜੀਵੰਤ ਕਰਦੀਆਂ ਹਨ।',
   'The opening links causation, the crushing of garab and mastery over light with a sharp understanding. The second row gives that radiance a material poetic vocabulary: eight glittering weapons, flashing arms and lightning.',
   'ਸ਼ੁਰੂ ਕਾਰਨ ਹੋਣ, ਗਰਬ ਦੇ ਨਾਸ ਅਤੇ ਜੋਤਿ ਉੱਤੇ ਜਿੱਤ ਨੂੰ ਤਿੱਖੀ ਮਤਿ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਦੂਜੀ ਪੰਕਤੀ ਉਸ ਤੇਜ ਨੂੰ ਕਾਵਿ ਦੀ ਦ੍ਰਿਸ਼ਟ ਸ਼ਬਦਾਵਲੀ ਦਿੰਦੀ ਹੈ: ਚਮਕਦੇ ਅੱਠ ਸ਼ਸਤ੍ਰ, ਝਮਕਦੇ ਹਥਿਆਰ ਅਤੇ ਬਿਜਲੀ।',
   'The third row repeats the soundscape of drum, roaring animal and quivering arms, now alongside a pure course. The final acclaim places the same power at the beginning of ages and beyond any first beginning.',
   'ਤੀਜੀ ਪੰਕਤੀ ਡੁਕਡੁਕੀ, ਗਰਜਦੇ ਪਸ਼ੂ ਅਤੇ ਫਰਕਦੀਆਂ ਬਾਹਾਂ ਦਾ ਧੁਨੀ-ਦ੍ਰਿਸ਼ ਫਿਰ ਲਿਆਉਂਦੀ ਹੈ, ਹੁਣ ਨਾਲ ਸੁੱਧ ਗਤੀ ਹੈ। ਅੰਤਲੀ ਜੈ ਉਸੇ ਸ਼ਕਤੀ ਨੂੰ ਜੁਗਾਂ ਦੇ ਮੁੱਢ ਅਤੇ ਆਪਣੇ ਮੁੱਢ ਤੋਂ ਪਰੇ ਰੱਖਦੀ ਹੈ।',
   'Harbans Singh’s padarth gives ਬਾਘ an animal-roar sense, while his running explanation expands the scene to a horse roaring like a lion. The pinned row names ਬਾਘ, not a horse, so the expansion is not inserted into the original. Sardara has no arth at this locus. Repeated sound-patterns connect this stanza to 213, but its opening concern with causation and pride gives it a distinct argument.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਪਦਾਰਥ ਬਾਘ ਨੂੰ ਪਸ਼ੂ ਦੀ ਗਰਜ ਰਾਹੀਂ ਲੈਂਦਾ ਹੈ, ਜਦਕਿ ਚੱਲਦਾ ਅਰਥ ਸ਼ੇਰ ਵਾਂਗ ਗਰਜਦੀ ਘੋੜੀ ਤੱਕ ਦ੍ਰਿਸ਼ ਵਧਾਉਂਦਾ ਹੈ। ਮੂਲ ਪੰਕਤੀ ਬਾਘ ਲਿਖਦੀ ਹੈ, ਘੋੜੀ ਨਹੀਂ; ਇਸ ਲਈ ਉਹ ਵਿਸਤਾਰ ਮੂਲ ਵਿੱਚ ਨਹੀਂ ਪਾਇਆ। ਸਰਦਾਰਾ ਇਸ ਥਾਂ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਮੁੜਦੇ ਧੁਨੀ-ਢੰਗ ਇਸ ਛੰਦ ਨੂੰ 213 ਨਾਲ ਜੋੜਦੇ ਹਨ, ਪਰ ਸ਼ੁਰੂ ਦੇ ਕਾਰਨ ਅਤੇ ਹੰਕਾਰ ਵਾਲੇ ਪਦ ਇਸ ਨੂੰ ਖ਼ਾਸ ਵਿਚਾਰ ਦਿੰਦੇ ਹਨ।')

ch(229,'Repeated rescue and the cutting of death','ਮੁੜਦਾ ਉੱਧਾਰ ਅਤੇ ਕਾਲ ਦਾ ਕੱਟਣਾ',
   'The lone heroic power defeats Chhachhrasur, raises the fallen and rescues from hell. The praise expands from named adversaries to sin, unbreakable forces and death itself.',
   'ਇਕੱਲੀ ਜੋਧਾ ਸ਼ਕਤੀ ਚਛਰਾਸੁਰ ਹਰਾਉਂਦੀ, ਪਤਿਤ ਉਠਾਉਂਦੀ ਅਤੇ ਨਰਕ ਤੋਂ ਬਚਾਉਂਦੀ ਹੈ। ਉਸਤਤ ਨਾਂਵਾਲੇ ਵਿਰੋਧੀਆਂ ਤੋਂ ਪਾਪ, ਅਟੁੱਟ ਬਲਾਂ ਅਤੇ ਕਾਲ ਤੱਕ ਫੈਲਦੀ ਹੈ।',
   'The opening describes a single warrior through defeating Chhachhrasur and saving those in danger. The second row intensifies the scope: sins are broken, wickedness is overcome, what seemed unbreakable is shattered and kaal is cut.',
   'ਸ਼ੁਰੂ ਚਛਰਾਸੁਰ ਦੀ ਹਾਰ ਅਤੇ ਸੰਕਟ ਵਾਲਿਆਂ ਨੂੰ ਬਚਾਉਣ ਰਾਹੀਂ ਇੱਕ ਜੋਧੇ ਦਾ ਵਰਣਨ ਕਰਦਾ ਹੈ। ਦੂਜੀ ਪੰਕਤੀ ਖੇਤਰ ਵਧਾਉਂਦੀ ਹੈ: ਪਾਪ ਟੁੱਟਦੇ, ਦੁਸ਼ਟਤਾ ਹਾਰਦੀ, ਅਟੁੱਟ ਜਾਪਦਾ ਖੰਡਿਆ ਅਤੇ ਕਾਲ ਕੱਟਿਆ ਜਾਂਦਾ ਹੈ।',
   'A lovely moon-like face appears beside another repetition of rescue from hell and uplift of the fallen, followed by Mund’s defeat. The refrain returns to Mahishasur, Dhum and the primal account. Repeated rescue is therefore as structurally prominent as repeated combat.',
   'ਸੁੰਦਰ ਚੰਦ-ਮੁਖ ਨਾਲ ਫਿਰ ਨਰਕ ਤੋਂ ਬਚਾਉਣਾ ਅਤੇ ਪਤਿਤ ਉਠਾਉਣਾ ਦੁਹਰਿਆ ਹੈ, ਪਿੱਛੋਂ ਮੁੰਡ ਦੀ ਹਾਰ ਹੈ। ਟੇਕ ਮਹਿਖਾਸੁਰ, ਧੂਮ ਅਤੇ ਆਦਿ ਕਥਾ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਇਸ ਲਈ ਬਣਤਰ ਵਿੱਚ ਮੁੜਦਾ ਉੱਧਾਰ ਮੁੜਦੇ ਜੁੱਧ ਜਿੰਨਾ ਹੀ ਉੱਘਾ ਹੈ।',
   'Harbans Singh’s local explanation retains both the moon-face image and the defeat of death; neither should be absorbed into a vague claim of beauty or strength. Sardara supplies no arth for the stanza. The repeated patit udharan gives the passage a particular ethical direction within its imagery: acclaim concerns lifting the fallen as well as vanquishing opponents, without supplying an invented history for the battles.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਅਰਥ ਚੰਦ-ਮੁਖ ਅਤੇ ਕਾਲ ਦੀ ਹਾਰ ਦੋਵੇਂ ਰੱਖਦਾ ਹੈ; ਕਿਸੇ ਨੂੰ ਵੀ ਸੁੰਦਰਤਾ ਜਾਂ ਬਲ ਦੇ ਧੁੰਦਲੇ ਦਾਅਵੇ ਵਿੱਚ ਨਹੀਂ ਗੁਆਉਣਾ। ਸਰਦਾਰਾ ਛੰਦ ਦਾ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ। ਮੁੜਦਾ ਪਤਿਤ ਉਧਾਰਣ ਇਸ ਦੇ ਬਿੰਬਾਂ ਵਿੱਚ ਖ਼ਾਸ ਨੈਤਿਕ ਦਿਸ਼ਾ ਦਿੰਦਾ ਹੈ: ਜੈ ਡਿੱਗਿਆਂ ਨੂੰ ਉਠਾਉਣ ਦੀ ਵੀ ਹੈ ਅਤੇ ਵਿਰੋਧੀ ਹਰਾਉਣ ਦੀ ਵੀ; ਜੰਗਾਂ ਦਾ ਘੜਿਆ ਇਤਿਹਾਸ ਨਹੀਂ ਜੋੜਿਆ।')

ch(230,'The final martial refrain','ਜੁੱਧਕ ਲੜੀ ਦੀ ਅੰਤਲੀ ਟੇਕ',
   'The sequence closes by gathering Raktasur, Chand, Bidala, Dhum, Sumbh and Nisumbh into one intense victory hymn. Arrow-rain, fierce wrath and dharam’s flag lead to the repeated acclaim of Mahishasur’s defeat.',
   'ਲੜੀ ਰਕਤਾਸੁਰ, ਚੰਡ, ਬਿੜਾਲ, ਧੂਮ, ਸੁੰਭ ਅਤੇ ਨਿਸੁੰਭ ਨੂੰ ਇੱਕ ਤੀਖੀ ਜੈ-ਉਸਤਤ ਵਿੱਚ ਇਕੱਠਾ ਕਰਕੇ ਮੁੱਕਦੀ ਹੈ। ਤੀਰ-ਵਰਖਾ, ਘੋਰ ਰੋਸ ਅਤੇ ਧਰਮ ਦੀ ਧੁਜ ਮਹਿਖਾਸੁਰ ਦੀ ਹਾਰ ਦੀ ਮੁੜਦੀ ਜੈ ਵੱਲ ਲੈ ਜਾਂਦੇ ਹਨ।',
   'The first row names defeated asuras in quick succession. The second answers with a stream of arrows, the crushing of hostile forces, immeasurable anger and dharam’s standard. Force and the stated cause it serves remain linked in the wording.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਹਾਰੇ ਅਸੁਰਾਂ ਦੇ ਨਾਂ ਤੇਜ਼ੀ ਨਾਲ ਗਿਣਦੀ ਹੈ। ਦੂਜੀ ਤੀਰਾਂ ਦੀ ਧਾਰ, ਵੈਰੀ ਬਲਾਂ ਨੂੰ ਮਥਣਾ, ਅਤੁਲ ਅਮਰਖ ਅਤੇ ਧਰਮ ਦੀ ਧੁਜ ਲਿਆਉਂਦੀ ਹੈ। ਬਲ ਅਤੇ ਉਹ ਜਿਸ ਦੱਸੇ ਕਾਰਜ ਲਈ ਹੈ, ਸ਼ਬਦਾਂ ਵਿੱਚ ਜੁੜੇ ਰਹਿੰਦੇ ਹਨ।',
   'Dhumralochan’s destruction and blood-drinking precede the Sumbh–Nisumbh pair. The final Mahishasur refrain then moves to adi, aneel and agadh: the primal power exceeds counting and comprehension. This is the local twentieth stanza and cumulative Chhand 230.',
   'ਧੂਮ੍ਰਲੋਚਨ ਦਾ ਨਾਸ ਅਤੇ ਖ਼ੂਨ ਪੀਣ ਦਾ ਬਿੰਬ ਸੁੰਭ–ਨਿਸੁੰਭ ਜੋੜ ਤੋਂ ਪਹਿਲਾਂ ਹਨ। ਅੰਤਲੀ ਮਹਿਖਾਸੁਰ-ਟੇਕ ਫਿਰ ਆਦਿ, ਅਨੀਲ ਅਤੇ ਅਗਾਧ ਵੱਲ ਜਾਂਦੀ ਹੈ: ਮੁੱਢਲੀ ਸ਼ਕਤੀ ਗਿਣਤੀ ਅਤੇ ਸਮਝ ਤੋਂ ਪਰੇ ਹੈ। ਇਹ ਸਥਾਨਕ ਵੀਹਵਾਂ ਅਤੇ ਲਗਾਤਾਰ ਛੰਦ 230 ਹੈ।',
   'Harbans Singh’s running arth reads the Sumbh clause as his slaying; an isolated padarth label must not be used to invent an additional adversary named Nipat. Sardara prints the complete twenty-stanza sequence while reserving its interpretation and reporting a placement dispute. The next metre begins at 231. This draft preserves that received sequence without asserting that the scholarly placement question has been resolved.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਸੁੰਭ ਵਾਲੇ ਉਪਵਾਕ ਨੂੰ ਉਸ ਦਾ ਮਾਰਨਾ ਕਰਦਾ ਹੈ; ਇਕੱਲੇ ਪਦਾਰਥ-ਨਾਂ ਤੋਂ ਨਪਾਤ ਨਾਂ ਦਾ ਹੋਰ ਵਿਰੋਧੀ ਨਹੀਂ ਘੜਨਾ। ਸਰਦਾਰਾ ਪੂਰੀ ਵੀਹ-ਛੰਦੀ ਲੜੀ ਛਾਪਦੇ, ਪਰ ਅਰਥ ਰੋਕ ਕੇ ਸਥਾਨ ਦਾ ਮਤਭੇਦ ਦੱਸਦੇ ਹਨ। ਅਗਲਾ ਛੰਦ-ਰੂਪ 231 ਤੋਂ ਸ਼ੁਰੂ ਹੈ। ਇਹ ਖਰੜਾ ਮਿਲਿਆ ਕ੍ਰਮ ਰੱਖਦਾ ਹੈ; ਵਿਦਵਤ ਸਥਾਨ-ਸਵਾਲ ਸੁਲਝ ਗਿਆ ਹੋਣ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।')

ch(231,'Speaking within the limits of understanding','ਮਤਿ ਦੀ ਹੱਦ ਅੰਦਰ ਬੋਲਣਾ',
   'The speaker asks the Divine to tell how the Creator brought forth this whole expanse. Even though the One is beyond material limits, fearless and infinite, speech proceeds according to the measure of understanding.',
   'ਵਕਤਾ ਪ੍ਰਭੂ ਨੂੰ ਦੱਸਣ ਲਈ ਕਹਿੰਦਾ ਹੈ ਕਿ ਕਰਤੇ ਨੇ ਇਹ ਸਾਰਾ ਪਸਾਰਾ ਕਿਵੇਂ ਕੀਤਾ। ਇੱਕ ਭਾਵੇਂ ਤੱਤਾਂ ਦੀ ਹੱਦ ਤੋਂ ਪਰੇ, ਨਿਡਰ ਅਤੇ ਅਨੰਤ ਹੈ, ਫਿਰ ਵੀ ਬੋਲ ਮਤਿ ਦੀ ਪਹੁੰਚ ਅਨੁਸਾਰ ਚੱਲਦਾ ਹੈ।',
   'Tum kaho dev is an address requesting speech or disclosure. The next row identifies its subject: the Creator’s own making of the expanse. Harbans Singh reads these rows as a request to explain the Divine act of self-expansion.',
   'ਤੁਮ ਕਹੋ ਦੇਵ ਬੋਲਣ ਜਾਂ ਦੱਸਣ ਲਈ ਸੰਬੋਧਨ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਉਸ ਦਾ ਵਿਸ਼ਾ ਦਿੰਦੀ ਹੈ: ਕਰਤੇ ਦਾ ਆਪ ਕੀਤਾ ਪਸਾਰਾ। ਹਰਬੰਸ ਸਿੰਘ ਇਹ ਪੰਕਤੀਆਂ ਪ੍ਰਭੂ ਦੇ ਪਸਾਰਾ ਕਰਨ ਦੀ ਵਿਆਖਿਆ ਮੰਗਣ ਵਜੋਂ ਲੈਂਦੇ ਹਨ।',
   'Abhoot, anbhai and anant place the subject beyond ordinary material form, fear and a final boundary. The last row then brings speaking back to jatha mat, according to understanding. The request acknowledges that human description does not exhaust what it addresses.',
   'ਅਭੂਤ, ਅਨਭੈ ਅਤੇ ਅਨੰਤ ਵਿਸ਼ੇ ਨੂੰ ਆਮ ਸਥੂਲ ਰੂਪ, ਡਰ ਅਤੇ ਅੰਤਲੀ ਹੱਦ ਤੋਂ ਪਰੇ ਰੱਖਦੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਫਿਰ ਬੋਲ ਨੂੰ ਜਥਾ ਮਤ, ਸਮਝ ਅਨੁਸਾਰ, ਲਿਆਉਂਦੀ ਹੈ। ਬੇਨਤੀ ਮੰਨਦੀ ਹੈ ਕਿ ਮਨੁੱਖੀ ਵਰਣਨ ਆਪਣੇ ਸੰਬੋਧਨ ਦਾ ਪੂਰਾ ਅੰਤ ਨਹੀਂ ਪਾਉਂਦਾ।',
   'The commentaries differ in the speaker’s action: Harbans Singh develops a request that the Divine explain, while Sardara Singh’s running arth presents the speaker saying that he will describe. The pinned ਤੁਮ ਕਹੋ is retained, and the main explanation follows its request-form. The pinned ਤ੍ਰੈਣ ਤੰਤ also differs from the printed ਤੇਣ ਤੱਤ form; the teaching does not derive an invented three-part cosmology from that difference. This new stanza is not labeled an original answer to the earlier question dohras.',
   'ਟੀਕਿਆਂ ਵਿੱਚ ਵਕਤਾ ਦੀ ਕਰਨੀ ਵੱਖ ਹੈ: ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਭੂ ਤੋਂ ਦੱਸਣ ਦੀ ਬੇਨਤੀ ਖੋਲ੍ਹਦੇ ਹਨ, ਜਦਕਿ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਵਕਤਾ ਨੂੰ ਆਪ ਵਰਣਨ ਕਰਨ ਵਾਲਾ ਦੱਸਦਾ ਹੈ। ਮੂਲ ਤੁਮ ਕਹੋ ਰੱਖਿਆ ਅਤੇ ਮੁੱਖ ਵਿਆਖਿਆ ਉਸ ਦੇ ਬੇਨਤੀ-ਰੂਪ ਨਾਲ ਹੈ। ਮੂਲ ਤ੍ਰੈਣ ਤੰਤ ਵੀ ਛਪੇ ਤੇਣ ਤੱਤ ਤੋਂ ਵੱਖ ਹੈ; ਇਸ ਫ਼ਰਕ ਤੋਂ ਤਿੰਨ-ਹਿੱਸਿਆਂ ਦੀ ਘੜੀ ਸ੍ਰਿਸ਼ਟੀ-ਵਿਚਾਰਧਾਰਾ ਨਹੀਂ ਕੱਢੀ। ਇਹ ਨਵਾਂ ਛੰਦ ਪਹਿਲੇ ਪ੍ਰਸ਼ਨੀ ਦੋਹਰਿਆਂ ਦਾ ਮੂਲ ਉੱਤਰ ਨਹੀਂ ਕਿਹਾ।')

ch(232,'Creator, bountiful giver and unbounded power','ਕਰਤਾ, ਕਰੀਮ ਅਤੇ ਬੇਅੰਤ ਸ਼ਕਤੀ',
   'The Creator is generous, powerful, gracious and compassionate. Beyond division, material confinement, pain and fault, the One exceeds the limits that even the Vedas can describe.',
   'ਕਰਤਾ ਬਖ਼ਸ਼ਸ਼ੀਲ, ਸਮਰੱਥ, ਕਿਰਪਾਲ ਅਤੇ ਦਇਆਲ ਹੈ। ਦੂਜਾਪਣ, ਸਥੂਲ ਹੱਦ, ਦੁੱਖ ਅਤੇ ਦੋਖ ਤੋਂ ਪਰੇ ਇੱਕ ਉਸ ਅੰਤ ਤੋਂ ਵੱਡਾ ਹੈ ਜੋ ਵੇਦ ਵੀ ਬਿਆਨ ਕਰ ਸਕਣ।',
   'Karta, Karim, Qadir and Kirpal gather creation, generosity, power and grace in one line. The next row adds nonduality, freedom from material limitation, fearlessness and compassion. These are coordinated attributes of the same addressee.',
   'ਕਰਤਾ, ਕਰੀਮ, ਕਾਦਰ ਅਤੇ ਕ੍ਰਿਪਾਲ ਇੱਕ ਪੰਕਤੀ ਵਿੱਚ ਰਚਨਾ, ਬਖ਼ਸ਼ਿਸ਼, ਸ਼ਕਤੀ ਅਤੇ ਕਿਰਪਾ ਜੋੜਦੇ ਹਨ। ਅਗਲੀ ਅਦ੍ਵੈਤਤਾ, ਤੱਤਾਂ ਦੀ ਹੱਦ ਤੋਂ ਰਹਿਤਤਾ, ਨਿਡਰਤਾ ਅਤੇ ਦਇਆ ਜੋੜਦੀ ਹੈ। ਇਹ ਇੱਕੋ ਸੰਬੋਧਿਤ ਦੇ ਸਾਥੀ ਗੁਣ ਹਨ।',
   'The limitless giver is free from distress and wrongdoing. The closing neti neti is the Vedas’ recurring acknowledgement that no final description contains the One. Both inspected commentaries explain the expression through limitlessness.',
   'ਬੇਅੰਤ ਦਾਤਾ ਦੁੱਖ ਅਤੇ ਦੋਖ ਤੋਂ ਰਹਿਤ ਹੈ। ਅੰਤ ਦਾ ਨੇਤਿ ਨੇਤਿ ਵੇਦਾਂ ਦੀ ਮੁੜਦੀ ਮਾਨਤਾ ਹੈ ਕਿ ਕੋਈ ਅੰਤਿਮ ਵਰਣਨ ਇੱਕ ਨੂੰ ਨਹੀਂ ਘੇਰਦਾ। ਦੋਵੇਂ ਵੇਖੇ ਟੀਕੇ ਇਸ ਪਦ ਨੂੰ ਬੇਅੰਤਤਾ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'The opening draws its vocabulary from more than one linguistic register without dividing the praised reality. Harbans Singh and Sardara Singh both relate Karim to generosity and Qadir to power in their local explanations. The stanza thus supplies a positive account before the final limit of speech: inability to measure is not inability to recognize mercy. Neti is kept in its local praise context rather than turned into a claim that all meaningful knowledge is impossible.',
   'ਸ਼ੁਰੂ ਵੱਖ ਭਾਸ਼ਾਈ ਬੋਲੀਆਂ ਦੇ ਪਦ ਲੈਂਦਾ ਹੈ, ਪਰ ਉਸਤਤ ਕੀਤੀ ਹਕੀਕਤ ਨੂੰ ਵੰਡਦਾ ਨਹੀਂ। ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਕਰੀਮ ਨੂੰ ਬਖ਼ਸ਼ਿਸ਼ ਅਤੇ ਕਾਦਰ ਨੂੰ ਸ਼ਕਤੀ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਇਸ ਤਰ੍ਹਾਂ ਬੋਲ ਦੀ ਅੰਤਲੀ ਹੱਦ ਤੋਂ ਪਹਿਲਾਂ ਛੰਦ ਹਾਂ-ਪੱਖੀ ਪਛਾਣ ਦਿੰਦਾ ਹੈ: ਮਾਪ ਨਾ ਸਕਣਾ ਦਇਆ ਨੂੰ ਪਛਾਣ ਨਾ ਸਕਣਾ ਨਹੀਂ। ਨੇਤਿ ਨੂੰ ਸਥਾਨਕ ਉਸਤਤ ਵਿੱਚ ਰੱਖਿਆ ਹੈ, ਸਾਰੇ ਅਰਥਵਾਨ ਗਿਆਨ ਦੀ ਅਸੰਭਵਤਾ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਬਣਾਇਆ।')

ch(233,'Creation’s variety and the mind’s response','ਰਚਨਾ ਦੀ ਭਿੰਨਤਾ ਅਤੇ ਮਨ ਦਾ ਜਵਾਬ',
   'High and low forms belong to the Creator’s varied making, whose influence reaches everywhere. The stanza turns to the mind and asks why it does not serve the One to whom all living beings are related.',
   'ਉੱਚੇ ਅਤੇ ਨੀਵੇਂ ਰੂਪ ਕਰਤੇ ਦੀ ਭਿੰਨ ਰਚਨਾ ਹਨ, ਜਿਸ ਦਾ ਪ੍ਰਭਾਵ ਹਰ ਪਾਸੇ ਹੈ। ਛੰਦ ਮਨ ਵੱਲ ਮੁੜ ਕੇ ਪੁੱਛਦਾ ਹੈ ਕਿ ਸਾਰੇ ਜੀਵਾਂ ਨਾਲ ਸਬੰਧਤ ਉਸ ਇੱਕ ਦੀ ਸੇਵਾ ਕਿਉਂ ਨਹੀਂ ਕਰਦਾ।',
   'The first row describes many high and low formations. The next extends the Creator’s power across near and far shores. This variety belongs within one creative expanse; the wording is not an instruction to rank people’s worth.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਅਨੇਕ ਉੱਚੇ-ਨੀਵੇਂ ਬਣਾਉ ਦੱਸਦੀ ਹੈ। ਅਗਲੀ ਕਰਤੇ ਦਾ ਪ੍ਰਭਾਵ ਉਰਲੇ-ਪਰਲੇ ਪਾਰ ਤੱਕ ਲੈਂਦੀ ਹੈ। ਇਹ ਭਿੰਨਤਾ ਇੱਕੋ ਰਚਨਾਤਮਕ ਪਸਾਰੇ ਵਿੱਚ ਹੈ; ਸ਼ਬਦ ਲੋਕਾਂ ਦੀ ਕਦਰ ਉੱਚੀ-ਨੀਵੀਂ ਕਰਨ ਦਾ ਹੁਕਮ ਨਹੀਂ।',
   'The third row joins all living beings with knowing, and the fourth asks the foolish mind why it does not serve. The direct address changes the stanza from a description of the world into a challenge to the listener’s own response.',
   'ਤੀਜੀ ਪੰਕਤੀ ਸਭ ਜੀਵ-ਜੰਤਾਂ ਨੂੰ ਜਾਣਨ ਨਾਲ ਜੋੜਦੀ ਹੈ ਅਤੇ ਚੌਥੀ ਮੂੜ ਮਨ ਨੂੰ ਪੁੱਛਦੀ ਹੈ ਕਿ ਸੇਵਾ ਕਿਉਂ ਨਹੀਂ ਕਰਦਾ। ਸਿੱਧਾ ਸੰਬੋਧਨ ਛੰਦ ਨੂੰ ਜਗਤ ਦੇ ਵਰਣਨ ਤੋਂ ਸੁਣਨ ਵਾਲੇ ਦੀ ਆਪਣੀ ਕਰਨੀ ਦੇ ਸਵਾਲ ਵਿੱਚ ਬਦਲਦਾ ਹੈ।',
   'The subject of ਜਾਨੰਤ is interpreted differently. Harbans Singh’s arth presents living beings as knowing the One’s fear or authority; Sardara Singh presents the One as knowing all living beings. The main teaching preserves the shared relation without silently choosing one actor as a consensus. Both readings lead to the explicit question addressed to the mind, which remains the stanza’s practical turn.',
   'ਜਾਨੰਤ ਦਾ ਕਰਤਾ ਵੱਖ ਲਿਆ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਜੀਵਾਂ ਨੂੰ ਪ੍ਰਭੂ ਦਾ ਭੈ ਜਾਂ ਅਧਿਕਾਰ ਜਾਣਨ ਵਾਲੇ ਦੱਸਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਇੱਕ ਨੂੰ ਸਭ ਜੀਵਾਂ ਨੂੰ ਜਾਣਨ ਵਾਲਾ ਕਰਦੇ ਹਨ। ਮੁੱਖ ਸਿੱਖਿਆ ਸਾਂਝਾ ਸਬੰਧ ਰੱਖਦੀ ਹੈ; ਇੱਕ ਕਰਤਾ ਚੁੱਪਚਾਪ ਸਭ ਦੀ ਸਹਿਮਤੀ ਨਹੀਂ ਬਣਾਇਆ। ਦੋਵੇਂ ਪੜ੍ਹਤਾਂ ਮਨ ਨੂੰ ਕੀਤੇ ਸਪਸ਼ਟ ਸਵਾਲ ਤੱਕ ਜਾਂਦੀਆਂ ਹਨ, ਜੋ ਛੰਦ ਦਾ ਅਮਲੀ ਮੋੜ ਹੈ।')

ch(234,'Different observances and the undivided One','ਵੱਖ ਰੀਤਾਂ ਅਤੇ ਅਵੰਡ ਇੱਕ',
   'People direct worship toward different objects and directions. The stanza questions how such divisions make the One, whose reality is undivided, appear as separate rivals.',
   'ਲੋਕ ਵੱਖ ਵਸਤੂਆਂ ਅਤੇ ਦਿਸ਼ਾਵਾਂ ਵੱਲ ਉਪਾਸਨਾ ਕਰਦੇ ਹਨ। ਛੰਦ ਪੁੱਛਦਾ ਹੈ ਕਿ ਇਹ ਵੰਡਾਂ ਅਵੰਡ ਸਰੂਪ ਵਾਲੇ ਇੱਕ ਨੂੰ ਵੱਖ-ਵੱਖ ਕਿਵੇਂ ਵਿਖਾਉਂਦੀਆਂ ਹਨ।',
   'The first row criticizes a practice expressed by the difficult pinned word ਪਾਤ੍ਰ. The second names accomplished ascetics serving the sun. These are particular examples in the poem’s critique of mistaking a limited focus for the whole Divine.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਔਖੇ ਮੂਲ ਪਦ ਪਾਤ੍ਰ ਨਾਲ ਦੱਸੀ ਰੀਤ ਨੂੰ ਆਲੋਚਦੀ ਹੈ। ਦੂਜੀ ਸਿੱਧਾਂ-ਸਾਧਾਂ ਦੇ ਸੂਰਜ ਸੇਵਣ ਦਾ ਨਾਂ ਲੈਂਦੀ ਹੈ। ਇਹ ਸੀਮਿਤ ਕੇਂਦਰ ਨੂੰ ਸਾਰੇ ਪ੍ਰਭੂ ਦੀ ਥਾਂ ਮੰਨ ਲੈਣ ਦੀ ਕਾਵਿ-ਆਲੋਚਨਾ ਦੀਆਂ ਖ਼ਾਸ ਮਿਸਾਲਾਂ ਹਨ।',
   'Others turn away from the sun and bow in another direction; both commentators explain the westward orientation locally. The last row supplies the controlling claim: the Lord has one form, yet is perceived as dual. The target is the division imposed on the One.',
   'ਹੋਰ ਸੂਰਜ ਤੋਂ ਮੂੰਹ ਮੋੜ ਕੇ ਦੂਜੇ ਪਾਸੇ ਸਿਜਦਾ ਕਰਦੇ ਹਨ; ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਸਥਾਨਕ ਤੌਰ ਉੱਤੇ ਪੱਛਮ ਵੱਲ ਰੁਖ਼ ਦੱਸਦੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਮੁੱਖ ਦਾਅਵਾ ਦਿੰਦੀ ਹੈ: ਪ੍ਰਭੂ ਏਕ ਰੂਪ ਹੈ, ਪਰ ਦ੍ਵੈ ਕਰਕੇ ਦਿੱਸਦਾ ਹੈ। ਆਲੋਚਨਾ ਇੱਕ ਉੱਤੇ ਪਾਈ ਵੰਡ ਦੀ ਹੈ।',
   'The witnesses must not be conflated. The pinned text has ਪਾਤ੍ਰ. Harbans Singh explains leaf-offering associated with worship; Sardara Singh prints ਪਿਤ੍ਰ and explains departed ancestors, while also noting a ਪਤ੍ਰ leaf-reading. These are materially different words and practices. They remain explicit alternatives, and the draft does not silently replace ਪਾਤ੍ਰ. The critique is explained without adopting contempt for present-day communities as the lesson’s voice.',
   'ਗਵਾਹ ਇਕੱਠੇ ਗੁੰਝਲਾਉਣੇ ਨਹੀਂ। ਮੂਲ ਵਿੱਚ ਪਾਤ੍ਰ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਉਪਾਸਨਾ ਨਾਲ ਪੱਤੇ ਚੜ੍ਹਾਉਣਾ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਪਿਤ੍ਰ ਛਾਪ ਕੇ ਮਰੇ ਵਡੇਰੇ ਕਰਦੇ ਅਤੇ ਪਤ੍ਰ, ਪੱਤੇ, ਵਾਲੀ ਪੜ੍ਹਤ ਵੀ ਨੋਟ ਕਰਦੇ ਹਨ। ਇਹ ਅਰਥਕ ਤੌਰ ਉੱਤੇ ਵੱਖ ਪਦ ਅਤੇ ਰੀਤਾਂ ਹਨ। ਸਪਸ਼ਟ ਵਿਕਲਪ ਰੱਖੇ ਹਨ; ਖਰੜਾ ਪਾਤ੍ਰ ਚੁੱਪਚਾਪ ਨਹੀਂ ਬਦਲਦਾ। ਆਲੋਚਨਾ ਸਮਝਾਈ ਹੈ, ਪਰ ਅੱਜ ਦੇ ਭਾਈਚਾਰਿਆਂ ਲਈ ਨਫ਼ਰਤ ਸਿੱਖਿਆ ਦੀ ਬੋਲੀ ਨਹੀਂ ਬਣਾਈ।')

ch(235,'Radiance that does not wear away','ਨਾ ਛਿੱਜਣ ਵਾਲਾ ਪ੍ਰਕਾਸ਼',
   'The One’s light does not diminish and its giving has no final limit. Free from illness, sorrow and death, this undivided presence endures.',
   'ਇੱਕ ਦਾ ਤੇਜ ਘਟਦਾ ਨਹੀਂ ਅਤੇ ਉਸ ਦੀ ਦਾਤ ਦਾ ਅੰਤ ਨਹੀਂ। ਰੋਗ, ਸੋਗ ਅਤੇ ਮੌਤ ਤੋਂ ਰਹਿਤ ਇਹ ਅਵੰਡ ਹਾਜ਼ਰੀ ਕਾਇਮ ਹੈ।',
   'Anachhij tej describes radiance that cannot be worn away. Fearless illumination is followed by the limitless giver, nondual and imperishable. The praise links constancy with generosity rather than treating endurance as mere inactivity.',
   'ਅਨਛਿਜ ਤੇਜ ਉਹ ਪ੍ਰਕਾਸ਼ ਹੈ ਜੋ ਘਸ ਕੇ ਘਟਦਾ ਨਹੀਂ। ਨਿਡਰ ਪ੍ਰਕਾਸ਼ ਪਿੱਛੋਂ ਬੇਅੰਤ, ਅਦ੍ਵੈ ਅਤੇ ਅਨਾਸ ਦਾਤਾ ਹੈ। ਉਸਤਤ ਅਡੋਲਤਾ ਨੂੰ ਦਾਤ ਨਾਲ ਜੋੜਦੀ ਹੈ; ਟਿਕੇ ਰਹਿਣ ਨੂੰ ਨਿਰੀ ਨਿਸ਼ਕਿਰਿਆ ਨਹੀਂ ਕਰਦੀ।',
   'The final pair of rows denies every disease and sorrow, then fear, death and decay. These denials describe the praised Divine form; they do not claim that a human devotee’s body can never become ill or grieve.',
   'ਅੰਤਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਸਾਰੇ ਰੋਗ ਅਤੇ ਸੋਗ, ਫਿਰ ਡਰ, ਮੌਤ ਅਤੇ ਛਿੱਜਣ ਨੂੰ ਨਕਾਰਦੀਆਂ ਹਨ। ਇਹ ਨਕਾਰ ਉਸਤਤ ਕੀਤੇ ਰੱਬੀ ਸਰੂਪ ਦੇ ਹਨ; ਇਹ ਦਾਅਵਾ ਨਹੀਂ ਕਿ ਭਗਤ ਦਾ ਮਨੁੱਖੀ ਸਰੀਰ ਕਦੇ ਰੋਗੀ ਜਾਂ ਸੋਗਵਾਨ ਨਹੀਂ ਹੁੰਦਾ।',
   'Harbans Singh and Sardara Singh read ਅਨਾਸ locally through freedom from destruction. That sense is used here; a namelessness gloss found at another occurrence is not carried across automatically. The repeated light and endurance words form one sustained contrast with changing bodily conditions. The reader is invited to recognize constancy without turning a theological attribute into a medical promise.',
   'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਇੱਥੇ ਅਨਾਸ ਨੂੰ ਨਾਸ ਤੋਂ ਰਹਿਤਤਾ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ। ਉਹੀ ਅਰਥ ਇੱਥੇ ਹੈ; ਕਿਸੇ ਹੋਰ ਥਾਂ ਦਾ ਨਾਂ-ਰਹਿਤ ਅਰਥ ਆਪੇ ਨਹੀਂ ਲਿਆਂਦਾ। ਮੁੜਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਟਿਕਾਅ ਦੇ ਪਦ ਬਦਲਦੀਆਂ ਦੇਹੀ ਹਾਲਤਾਂ ਦੇ ਸਾਹਮਣੇ ਇੱਕ ਜੁੜਿਆ ਅਰਥ ਬਣਾਉਂਦੇ ਹਨ। ਪਾਠਕ ਅਡੋਲਤਾ ਪਛਾਣਦਾ ਹੈ; ਧਾਰਮਿਕ ਗੁਣ ਨੂੰ ਇਲਾਜ ਦਾ ਵਾਅਦਾ ਨਹੀਂ ਬਣਾਉਂਦਾ।')

ch(236,'Compassion present through water and land','ਜਲ-ਥਲ ਵਿੱਚ ਵਰਤਦੀ ਦਇਆ',
   'The complete, gracious One is a treasury of compassion and a remover of suffering and fault. Unstained and unbroken, this presence accompanies all through water and land.',
   'ਪੂਰਨ ਕਿਰਪਾਲ ਇੱਕ ਦਇਆ ਦਾ ਖ਼ਜ਼ਾਨਾ ਅਤੇ ਦੁੱਖ-ਦੋਖ ਦੂਰ ਕਰਨ ਵਾਲਾ ਹੈ। ਮੈਲ ਤੋਂ ਪਰੇ ਅਤੇ ਅਟੁੱਟ ਇਹ ਹਾਜ਼ਰੀ ਜਲ-ਥਲ ਵਿੱਚ ਸਭ ਦਾ ਸਾਥ ਹੈ।',
   'Karuna nidhan names a store of mercy, while kamal here is read as complete. The next row connects that compassion with the removal of distress and fault and with generous giving. The attributes describe an active care for beings.',
   'ਕਰੁਣਾ ਨਿਧਾਨ ਦਇਆ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹੈ; ਇੱਥੇ ਕਾਮਲ ਪੂਰਨ ਲਿਆ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਦਇਆ ਨੂੰ ਦੁੱਖ-ਦੋਖ ਹਟਾਉਣ ਅਤੇ ਦਾਤ ਦੇਣ ਨਾਲ ਜੋੜਦੀ ਹੈ। ਇਹ ਗੁਣ ਜੀਵਾਂ ਦੀ ਸਰਗਰਮ ਸੰਭਾਲ ਦੱਸਦੇ ਹਨ।',
   'Anjan bihin removes the stain of Maya in the local commentaries, and anbhanj names an unbroken master. Water and land then locate Divine influence throughout ordinary existence, with sarbatr sath emphasizing companionship everywhere.',
   'ਸਥਾਨਕ ਟੀਕਿਆਂ ਵਿੱਚ ਅੰਜਨ ਬਿਹੀਨ ਮਾਇਆ ਦੀ ਮੈਲ ਤੋਂ ਰਹਿਤ ਅਤੇ ਅਨਭੰਜ ਅਟੁੱਟ ਨਾਥ ਹੈ। ਫਿਰ ਜਲ-ਥਲ ਪ੍ਰਭਾਵ ਨੂੰ ਆਮ ਹੋਂਦ ਵਿੱਚ ਹਰ ਥਾਂ ਰੱਖਦੇ ਹਨ; ਸਰਬਤ੍ਰ ਸਾਥ ਹਰ ਥਾਂ ਦੀ ਸੰਗਤ ਉੱਤੇ ਜ਼ੋਰ ਹੈ।',
   'Both Harbans Singh and Sardara Singh read the anjan image through freedom from Maya’s stain. That lack of stain is not distance from the world: the closing row expressly affirms presence with all. The stanza therefore holds transcendence and care together in its own sequence, rather than requiring an added claim that the world is either abandoned or identical with a finite Divine body.',
   'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਅੰਜਨ ਦੇ ਬਿੰਬ ਨੂੰ ਮਾਇਆ ਦੀ ਮੈਲ ਤੋਂ ਰਹਿਤਤਾ ਨਾਲ ਲੈਂਦੇ ਹਨ। ਮੈਲ ਤੋਂ ਰਹਿਤ ਹੋਣਾ ਜਗਤ ਤੋਂ ਦੂਰੀ ਨਹੀਂ: ਅੰਤਲੀ ਪੰਕਤੀ ਸਪਸ਼ਟ ਸਭ ਨਾਲ ਹਾਜ਼ਰੀ ਕਹਿੰਦੀ ਹੈ। ਛੰਦ ਆਪਣੇ ਕ੍ਰਮ ਵਿੱਚ ਅਤੀਤਤਾ ਅਤੇ ਸੰਭਾਲ ਇਕੱਠੇ ਰੱਖਦਾ ਹੈ; ਜਗਤ ਤਿਆਗਿਆ ਹੈ ਜਾਂ ਸੀਮਿਤ ਰੱਬੀ ਸਰੀਰ ਹੀ ਹੈ, ਅਜਿਹਾ ਵਾਧੂ ਦਾਅਵਾ ਨਹੀਂ ਮੰਗਦਾ।')

ch(237,'No exclusive social or religious boundary','ਕਿਸੇ ਇੱਕ ਸਮਾਜਕ ਜਾਂ ਧਾਰਮਿਕ ਹੱਦ ਵਿੱਚ ਨਹੀਂ',
   'Caste, inherited standing, colour and bodily appearance do not contain the One. No single exclusive religious identity confines this presence, and enemy and friend stand alike before it.',
   'ਜਾਤ, ਵਿਰਾਸਤੀ ਦਰਜਾ, ਰੰਗ ਅਤੇ ਦੇਹੀ ਰੂਪ ਇੱਕ ਨੂੰ ਨਹੀਂ ਘੇਰਦੇ। ਕੋਈ ਇੱਕ ਵਿਸ਼ੇਸ਼ ਧਾਰਮਿਕ ਪਛਾਣ ਇਸ ਹਾਜ਼ਰੀ ਦੀ ਹੱਦ ਨਹੀਂ, ਅਤੇ ਵੈਰੀ ਤੇ ਮਿੱਤਰ ਉਸ ਅੱਗੇ ਇੱਕ ਸਾਰ ਹਨ।',
   'The first row denies caste, social classification, divisive distinction and delusion as Divine boundaries. The next denies colour, shape and an exclusive ek dharam. Sardara Singh develops the last phrase by saying that all dharams belong to the One.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਜਾਤ, ਪਾਤ, ਵੰਡਣ ਵਾਲਾ ਭੇਦ ਅਤੇ ਭਰਮ ਨੂੰ ਰੱਬੀ ਹੱਦ ਵਜੋਂ ਨਕਾਰਦੀ ਹੈ। ਅਗਲੀ ਰੰਗ, ਰੂਪ ਅਤੇ ਇਕੱਲੇ ਏਕ ਧਰਮ ਦੀ ਹੱਦ ਨਕਾਰਦੀ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਅੰਤਲੇ ਪਦ ਨੂੰ ਸਾਰੇ ਧਰਮ ਉਸ ਦੇ ਹੋਣ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'Enemy and friend are placed on an equal footing. The ending gives this impartiality an imperishable, unmoving and boundless ground. The One does not change allegiance as human parties and social categories change.',
   'ਵੈਰੀ ਅਤੇ ਮਿੱਤਰ ਇੱਕ ਸਾਰ ਰੱਖੇ ਹਨ। ਅੰਤ ਇਸ ਸਮਤਾ ਨੂੰ ਅਛੈ, ਅਬਿਚਲ ਅਤੇ ਅਪਾਰ ਆਧਾਰ ਦਿੰਦਾ ਹੈ। ਮਨੁੱਖੀ ਧਿਰਾਂ ਅਤੇ ਸਮਾਜਕ ਵਰਗਾਂ ਦੇ ਬਦਲਣ ਨਾਲ ਇੱਕ ਆਪਣੀ ਵਫ਼ਾਦਾਰੀ ਨਹੀਂ ਬਦਲਦਾ।',
   'Harbans Singh’s denial of a fixed dharam and Sardara Singh’s inclusive explanation are related but distinct formulations. Neither is used to say that truthful conduct has no value. The stanza addresses the inability of any exclusive identity to capture the Divine, while enemy–friend equality checks the impulse to make the One the private possession of one’s own faction.',
   'ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਬੱਝੇ ਧਰਮ ਦਾ ਨਕਾਰ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਸਭ ਨੂੰ ਲੈਣ ਵਾਲਾ ਅਰਥ ਸਬੰਧਤ ਪਰ ਵੱਖ ਕਥਨ ਹਨ। ਕਿਸੇ ਨਾਲ ਇਹ ਨਹੀਂ ਕਿਹਾ ਕਿ ਸੱਚੀ ਕਰਨੀ ਦੀ ਕਦਰ ਨਹੀਂ। ਛੰਦ ਦੱਸਦਾ ਹੈ ਕਿ ਕੋਈ ਵਿਸ਼ੇਸ਼ ਪਛਾਣ ਪ੍ਰਭੂ ਨੂੰ ਨਹੀਂ ਸਮੇਟਦੀ; ਵੈਰੀ-ਮਿੱਤਰ ਸਮਤਾ ਇੱਕ ਨੂੰ ਆਪਣੀ ਧਿਰ ਦੀ ਨਿੱਜੀ ਮਲਕੀਅਤ ਬਣਾਉਣ ਦੀ ਖਿੱਚ ਰੋਕਦੀ ਹੈ।')

ch(238,'Questions that undo a fixed portrait','ਬੱਝਾ ਚਿੱਤਰ ਖੋਲ੍ਹਦੇ ਸਵਾਲ',
   'What house, costume, name or caste could finally define the One whose form cannot be known? The stanza also denies the private household of enemy, friend, son and brother as a Divine limit.',
   'ਜਿਸ ਇੱਕ ਦਾ ਰੂਪ ਪੂਰਾ ਜਾਣਿਆ ਨਹੀਂ ਜਾਂਦਾ, ਉਸ ਨੂੰ ਕਿਹੜਾ ਘਰ, ਭੇਖ, ਨਾਂ ਜਾਂ ਜਾਤ ਅੰਤਿਮ ਤੌਰ ਉੱਤੇ ਬੰਨ੍ਹ ਸਕਦੀ ਹੈ? ਛੰਦ ਵੈਰੀ, ਮਿੱਤਰ, ਪੁੱਤਰ ਅਤੇ ਭਰਾ ਵਾਲੇ ਨਿੱਜੀ ਘਰਾਣੇ ਨੂੰ ਵੀ ਰੱਬੀ ਹੱਦ ਵਜੋਂ ਨਕਾਰਦਾ ਹੈ।',
   'The opening says that the form and outline cannot be comprehensively known. The next row asks where such a presence dwells and what dress could identify it. The question-form is part of the teaching, not an invitation to invent an address or costume.',
   'ਸ਼ੁਰੂ ਕਹਿੰਦਾ ਹੈ ਕਿ ਰੂਪ ਅਤੇ ਰੇਖ ਪੂਰੀ ਤਰ੍ਹਾਂ ਨਹੀਂ ਜਾਣੇ ਜਾਂਦੇ। ਅਗਲੀ ਪੰਕਤੀ ਪੁੱਛਦੀ ਹੈ ਕਿ ਅਜਿਹੀ ਹਾਜ਼ਰੀ ਕਿੱਥੇ ਵੱਸਦੀ ਅਤੇ ਕਿਹੜਾ ਭੇਖ ਉਸ ਨੂੰ ਪਛਾਣਾਵੇ। ਸਵਾਲ-ਰੂਪ ਸਿੱਖਿਆ ਦਾ ਹਿੱਸਾ ਹੈ; ਪਤਾ ਜਾਂ ਪੁਸ਼ਾਕ ਘੜਨ ਦੀ ਸੱਦ ਨਹੀਂ।',
   'The inquiry continues through name and caste, then refuses a private network of enemy, friend, child or sibling. The sequence dismantles ordinary ways of locating an individual within society while continuing to address the Divine.',
   'ਪੁੱਛ ਨਾਂ ਅਤੇ ਜਾਤ ਰਾਹੀਂ ਅੱਗੇ ਜਾਂਦੀ, ਫਿਰ ਵੈਰੀ, ਮਿੱਤਰ, ਪੁੱਤਰ ਜਾਂ ਭਰਾ ਦਾ ਨਿੱਜੀ ਜਾਲ ਨਕਾਰਦੀ ਹੈ। ਲੜੀ ਕਿਸੇ ਵਿਅਕਤੀ ਨੂੰ ਸਮਾਜ ਵਿੱਚ ਟਿਕਾਉਣ ਦੇ ਆਮ ਢੰਗ ਖੋਲ੍ਹਦੀ ਹੈ, ਪਰ ਪ੍ਰਭੂ ਦਾ ਸੰਬੋਧਨ ਜਾਰੀ ਰੱਖਦੀ ਹੈ।',
   'Both inspected commentaries preserve this questioning movement. The poem does not forbid devotional names; it asks which name could serve as an exhaustive identity alongside caste, costume and household. Reading the terms together prevents a bare denial from obscuring the ongoing relationship of praise. The source remains a set of questions and denials rather than a list of factual biographical answers.',
   'ਦੋਵੇਂ ਵੇਖੇ ਟੀਕੇ ਇਹ ਪ੍ਰਸ਼ਨੀ ਚਾਲ ਰੱਖਦੇ ਹਨ। ਕਾਵਿ ਭਗਤੀ ਦੇ ਨਾਂ ਮਨ੍ਹਾ ਨਹੀਂ ਕਰਦਾ; ਉਹ ਪੁੱਛਦਾ ਹੈ ਕਿ ਜਾਤ, ਭੇਖ ਅਤੇ ਘਰਾਣੇ ਨਾਲ ਕਿਹੜਾ ਨਾਂ ਪੂਰੀ ਪਛਾਣ ਹੋ ਸਕੇ। ਪਦ ਇਕੱਠੇ ਪੜ੍ਹਨ ਨਾਲ ਨਿਰਾ ਨਕਾਰ ਚੱਲਦੇ ਉਸਤਤ-ਸਬੰਧ ਨੂੰ ਨਹੀਂ ਓਹਲਦਾ। ਸਰੋਤ ਸਵਾਲਾਂ ਅਤੇ ਨਕਾਰਾਂ ਦਾ ਸਮੂਹ ਰਹਿੰਦਾ ਹੈ, ਜੀਵਨੀ ਦੇ ਤੱਥੀ ਉੱਤਰਾਂ ਦੀ ਸੂਚੀ ਨਹੀਂ।')

ch(239,'The unmarked cause that cares for all','ਚਿੰਨ੍ਹ-ਰਹਿਤ ਕਾਰਨ ਜੋ ਸਭ ਨੂੰ ਪਾਲਦਾ ਹੈ',
   'The treasury of compassion is the cause of existence, beyond an identifying mark or bodily form. Free from affliction and mortality, the One nevertheless tends every living being.',
   'ਦਇਆ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹੋਂਦ ਦਾ ਕਾਰਨ ਹੈ ਅਤੇ ਪਛਾਣ ਦੇ ਚਿੰਨ੍ਹ ਜਾਂ ਦੇਹੀ ਰੂਪ ਤੋਂ ਪਰੇ ਹੈ। ਖੇਦ ਅਤੇ ਮੌਤ ਤੋਂ ਰਹਿਤ ਇੱਕ ਫਿਰ ਵੀ ਹਰ ਜੀਵ ਦੀ ਪਾਲਣਾ ਕਰਦਾ ਹੈ।',
   'Karuna nidhan and karan sarup place mercy and causation together. The second row removes emblem, sign, colour and shape as enclosing definitions. The creative cause cannot be identified by a bodily badge.',
   'ਕਰੁਣਾ ਨਿਧਾਨ ਅਤੇ ਕਾਰਣ ਸਰੂਪ ਦਇਆ ਅਤੇ ਕਾਰਨ ਹੋਣਾ ਇਕੱਠੇ ਕਰਦੇ ਹਨ। ਦੂਜੀ ਪੰਕਤੀ ਚੱਕ੍ਰ, ਚਿਹਨ, ਰੰਗ ਅਤੇ ਰੂਪ ਨੂੰ ਘੇਰਨ ਵਾਲੀਆਂ ਪਰਿਭਾਸ਼ਾਵਾਂ ਵਜੋਂ ਹਟਾਉਂਦੀ ਹੈ। ਰਚਨਾਤਮਕ ਕਾਰਨ ਕਿਸੇ ਦੇਹੀ ਬਿੱਲੇ ਨਾਲ ਨਹੀਂ ਪਛਾਣਿਆ ਜਾ ਸਕਦਾ।',
   'The next row denies affliction, division, binding action and death in relation to the One. The final row affirms the nurture of all living beings. Freedom from the constraints borne by creatures is therefore joined to active responsibility for them.',
   'ਅਗਲੀ ਪੰਕਤੀ ਇੱਕ ਨਾਲ ਖੇਦ, ਭੇਦ, ਬੰਨ੍ਹਣ ਵਾਲੇ ਕਰਮ ਅਤੇ ਕਾਲ ਦਾ ਸਬੰਧ ਨਕਾਰਦੀ ਹੈ। ਅੰਤਲੀ ਸਭ ਜੀਵ-ਜੰਤਾਂ ਦੀ ਪਾਲਣਾ ਪੱਕੀ ਕਰਦੀ ਹੈ। ਇਸ ਲਈ ਜੀਵਾਂ ਦੀਆਂ ਹੱਦਾਂ ਤੋਂ ਸੁਤੰਤਰਤਾ ਉਨ੍ਹਾਂ ਦੀ ਸਰਗਰਮ ਸੰਭਾਲ ਨਾਲ ਜੁੜੀ ਹੈ।',
   'The compressed ਖੇਦ ਭੇਦ ਨਹੀ ਕਰਮ ਕਾਲ invites care in assigning relations. Harbans Singh’s arth stresses freedom from the pain of action and death; Sardara Singh also expands the passage through not producing affliction by deeds and not being subject to death. These are not silently collapsed into a single literal translation. The explicit closing care for every creature provides the stable centre shared by the local readings.',
   'ਸੰਖੇਪ ਖੇਦ ਭੇਦ ਨਹੀ ਕਰਮ ਕਾਲ ਵਿੱਚ ਸਬੰਧ ਲਾਉਣ ਸਮੇਂ ਧਿਆਨ ਚਾਹੀਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਕਰਮ ਦੇ ਦੁੱਖ ਅਤੇ ਕਾਲ ਤੋਂ ਰਹਿਤਤਾ ਉੱਤੇ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਕਰਮਾਂ ਨਾਲ ਦੁੱਖ ਨਾ ਪੈਦਾ ਕਰਨ ਅਤੇ ਕਾਲ ਦੇ ਵੱਸ ਨਾ ਹੋਣ ਰਾਹੀਂ ਵੀ ਖੋਲ੍ਹਦੇ ਹਨ। ਇਹ ਚੁੱਪਚਾਪ ਇੱਕੋ ਸ਼ਾਬਦਿਕ ਅਨੁਵਾਦ ਨਹੀਂ ਬਣਾਏ। ਅੰਤ ਦੀ ਹਰ ਜੀਵ ਦੀ ਸੰਭਾਲ ਸਥਾਨਕ ਪੜ੍ਹਤਾਂ ਦਾ ਟਿਕਵਾਂ ਸਾਂਝਾ ਕੇਂਦਰ ਹੈ।')

ch(240,'Wisdom, freedom and unequalled strength','ਬੁੱਧਿ, ਸੁਤੰਤਰਤਾ ਅਤੇ ਅਨੂਪ ਬਲ',
   'The exalted One is pure, free and wise, unmatched in battle and unstained by worldly attachment. No fixed appearance contains this unfading radiance.',
   'ਉੱਚਾ ਇੱਕ ਪਵਿੱਤਰ, ਸੁਤੰਤਰ ਅਤੇ ਬੁੱਧਿ-ਸਰੂਪ ਹੈ, ਜੁੱਧ ਵਿੱਚ ਅਨੂਪ ਅਤੇ ਸੰਸਾਰੀ ਲਗਾਵ ਤੋਂ ਅਦਾਗ। ਕੋਈ ਬੱਝੀ ਸ਼ਕਲ ਇਸ ਨਾ ਛਿੱਜਦੇ ਤੇਜ ਨੂੰ ਨਹੀਂ ਘੇਰਦੀ।',
   'Urdham, birahat and sudham move through exaltation, freedom from imposed constraints and purity. The next row joins wisdom, the difficult apaal epithet and unmatched battle-strength. Harbans Singh explains apaal through not needing another to nurture the One.',
   'ਉਰਧੰ, ਬਿਰਹਤ ਅਤੇ ਸੁਧੰ ਉਚਾਈ, ਥੋਪੀ ਬੰਨ੍ਹ ਤੋਂ ਸੁਤੰਤਰਤਾ ਅਤੇ ਪਵਿੱਤਰਤਾ ਰਾਹੀਂ ਜਾਂਦੇ ਹਨ। ਅਗਲੀ ਪੰਕਤੀ ਬੁੱਧਿ, ਔਖਾ ਅਪਾਲ ਪਦ ਅਤੇ ਅਨੂਪ ਜੁੱਧ-ਬਲ ਜੋੜਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਪਾਲ ਨੂੰ ਕਿਸੇ ਹੋਰ ਦੀ ਪਾਲਣਾ ਦੀ ਲੋੜ ਨਾ ਹੋਣ ਨਾਲ ਲੈਂਦੇ ਹਨ।',
   'The third row refuses form, outline, colour and raag as fixed boundaries. The closing qualities affirm light that does not wear away, freedom from entanglement and absence of stain. Strength is described without a limiting bodily portrait.',
   'ਤੀਜੀ ਪੰਕਤੀ ਰੂਪ, ਰੇਖ, ਰੰਗ ਅਤੇ ਰਾਗ ਨੂੰ ਬੱਝੀਆਂ ਹੱਦਾਂ ਵਜੋਂ ਨਕਾਰਦੀ ਹੈ। ਅੰਤਲੇ ਗੁਣ ਨਾ ਛਿੱਜਦਾ ਤੇਜ, ਅਲਿਪਤਤਾ ਅਤੇ ਦਾਗ਼ ਦੀ ਗੈਰਹਾਜ਼ਰੀ ਕਹਿੰਦੇ ਹਨ। ਬਲ ਬੰਨ੍ਹਣ ਵਾਲੇ ਦੇਹੀ ਚਿੱਤਰ ਤੋਂ ਬਿਨਾ ਵਰਣਿਆ ਹੈ।',
   'The pinned word is ਅਪਾਲ, also read by Harbans Singh through freedom from nurture. Sardara Singh instead prints ਅਪਾਰ and glosses limitlessness. That word-form difference matters: boundlessness and not needing a nurturer are related theological claims but not the same lexical explanation. The original is retained. Both sources’ local birahat explanations concern freedom from a prescribed external rule or convention, not a command to abandon ethical conduct.',
   'ਮੂਲ ਪਦ ਅਪਾਲ ਹੈ, ਜਿਸ ਨੂੰ ਹਰਬੰਸ ਸਿੰਘ ਪਾਲਣਾ ਤੋਂ ਰਹਿਤਤਾ ਨਾਲ ਵੀ ਲੈਂਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਦੀ ਛਪਾਈ ਅਪਾਰ ਹੈ ਅਤੇ ਉਹ ਬੇਅੰਤਤਾ ਕਰਦੇ ਹਨ। ਪਦ-ਰੂਪ ਦਾ ਇਹ ਫ਼ਰਕ ਜ਼ਰੂਰੀ ਹੈ: ਬੇਹੱਦ ਹੋਣਾ ਅਤੇ ਪਾਲਣਹਾਰ ਦੀ ਲੋੜ ਨਾ ਹੋਣਾ ਸਬੰਧਤ ਧਾਰਮਿਕ ਗੱਲਾਂ ਹਨ, ਪਰ ਇੱਕੋ ਸ਼ਬਦੀ ਵਿਆਖਿਆ ਨਹੀਂ। ਮੂਲ ਰੱਖਿਆ ਹੈ। ਦੋਵੇਂ ਸਰੋਤਾਂ ਦੇ ਸਥਾਨਕ ਬਿਰਹਤ ਅਰਥ ਬਾਹਰਲੀ ਬੱਝੀ ਰੀਤ ਤੋਂ ਸੁਤੰਤਰਤਾ ਨਾਲ ਹਨ, ਨੇਕ ਕਰਨੀ ਤਿਆਗਣ ਦਾ ਹੁਕਮ ਨਹੀਂ।')

ch(241,'Sovereignty with attention to the lowly','ਅਧਿਕਾਰ ਨਾਲ ਦੀਨਾਂ ਵੱਲ ਧਿਆਨ',
   'The sovereign of water, land and the forested world cannot be measured to a final shore. Yet this generous One gives particular attention to the lowly, burning away their suffering and fault.',
   'ਜਲ, ਥਲ ਅਤੇ ਵਣ-ਜਗਤ ਦੇ ਮਾਲਕ ਦਾ ਅੰਤਲਾ ਪਾਰ ਮਾਪਿਆ ਨਹੀਂ ਜਾਂਦਾ। ਫਿਰ ਵੀ ਇਹ ਉਦਾਰ ਇੱਕ ਦੀਨਾਂ ਵੱਲ ਖ਼ਾਸ ਧਿਆਨ ਦੇ ਕੇ ਉਨ੍ਹਾਂ ਦੇ ਦੁੱਖ-ਦੋਖ ਸਾੜਦਾ ਹੈ।',
   'The first row names water, land, sovereignty and the far-reaching forest or embodied expanse. The second returns to the day-and-night acknowledgement neti neti. The setting is broad, while the act of praise is continual.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਜਲ, ਥਲ, ਅਧਿਕਾਰ ਅਤੇ ਦੂਰ ਫੈਲੇ ਵਣ ਜਾਂ ਤਨ ਦੇ ਪਸਾਰੇ ਨੂੰ ਲੈਂਦੀ ਹੈ। ਦੂਜੀ ਨਿਸ ਦਿਨ ਨੇਤਿ ਨੇਤਿ ਮੰਨਣ ਵੱਲ ਮੁੜਦੀ ਹੈ। ਖੇਤਰ ਵਿਸ਼ਾਲ ਹੈ ਅਤੇ ਉਸਤਤ ਦਾ ਕਰਮ ਲਗਾਤਾਰ।',
   'No far shore can be reached or fully grasped. The last row then turns from that immeasurable expanse to the deenan, the lowly or distressed, and calls the One their generous remover of dokh. The contrast keeps infinity connected to care.',
   'ਕੋਈ ਅੰਤਲਾ ਪਾਰ ਪਾਇਆ ਜਾਂ ਪੂਰਾ ਫੜਿਆ ਨਹੀਂ ਜਾਂਦਾ। ਅੰਤਲੀ ਪੰਕਤੀ ਫਿਰ ਉਸ ਅਪਾਰ ਪਸਾਰੇ ਤੋਂ ਦੀਨਾਂ, ਨੀਵਿਆਂ ਜਾਂ ਦੁਖੀਆਂ, ਵੱਲ ਮੁੜਦੀ ਅਤੇ ਇੱਕ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਦੋਖ ਦੂਰ ਕਰਨ ਵਾਲਾ ਉਦਾਰ ਆਖਦੀ ਹੈ। ਇਹ ਜੋੜ ਬੇਅੰਤਤਾ ਨੂੰ ਸੰਭਾਲ ਨਾਲ ਰੱਖਦਾ ਹੈ।',
   'At the final dokh clause, Harbans Singh’s arth emphasizes suffering, while Sardara Singh gives sins. Both are preserved as local alternatives, so the draft does not flatten every occurrence of dokh into one fixed English word. The pinned ਬਨ ਤਨ wording also remains unchanged despite the printed witness variation. The interpretive emphasis is the deliberate move from unbounded sovereignty to a specific concern for vulnerable beings.',
   'ਅੰਤਲੇ ਦੋਖ ਉਪਵਾਕ ਵਿੱਚ ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਦੁੱਖ ਉੱਤੇ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਪਾਪਾਂ ਉੱਤੇ ਹੈ। ਦੋਵੇਂ ਸਥਾਨਕ ਵਿਕਲਪ ਰੱਖੇ ਹਨ; ਖਰੜਾ ਹਰ ਦੋਖ ਨੂੰ ਇੱਕੋ ਅਟੱਲ ਸ਼ਬਦ ਨਹੀਂ ਕਰਦਾ। ਛਪੇ ਗਵਾਹ ਦੇ ਫ਼ਰਕ ਦੇ ਬਾਵਜੂਦ ਮੂਲ ਬਨ ਤਨ ਵੀ ਅਬਦਲ ਹੈ। ਵਿਆਖਿਆ ਦਾ ਜ਼ੋਰ ਬੇਅੰਤ ਅਧਿਕਾਰ ਤੋਂ ਨਿਰਬਲ ਜੀਵਾਂ ਦੀ ਖ਼ਾਸ ਚਿੰਤਾ ਵੱਲ ਕੀਤੇ ਮੋੜ ਉੱਤੇ ਹੈ।')

ch(242,'Even the greatest stand at the door','ਵੱਡੇ ਵੀ ਦਰ ਉੱਤੇ ਖੜ੍ਹੇ',
   'Countless Indras serve as water-bearers, countless Rudras stand as ascetics at the door, and Vedas, Vyasas and Brahmas still call the One limitless. Greatness among created beings does not reach the final measure of the Creator.',
   'ਅਨੇਕਾਂ ਇੰਦਰ ਪਾਣੀ ਭਰਨ ਵਾਲੇ, ਅਨੇਕਾਂ ਰੁਦ੍ਰ ਦਰ ਉੱਤੇ ਜੋਗੀ ਅਤੇ ਵੇਦ, ਬਿਆਸ ਤੇ ਬ੍ਰਹਮਾ ਫਿਰ ਵੀ ਇੱਕ ਨੂੰ ਬੇਅੰਤ ਆਖਦੇ ਹਨ। ਰਚੇ ਜੀਵਾਂ ਵਿੱਚ ਵਡਿਆਈ ਕਰਤੇ ਦਾ ਅੰਤਲਾ ਮਾਪ ਨਹੀਂ ਪਾਉਂਦੀ।',
   'The first pair of rows reverses familiar hierarchies: mighty Indras become panihar, and Rudras are ascetics at another’s door. Harbans Singh retains the water-bearing image; Sardara Singh broadens it to service or attendance.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਜਾਣੇ ਦਰਜੇ ਉਲਟਾਉਂਦੀਆਂ ਹਨ: ਸਮਰੱਥ ਇੰਦਰ ਪਾਨਿਹਾਰ ਹੁੰਦੇ ਅਤੇ ਰੁਦ੍ਰ ਕਿਸੇ ਹੋਰ ਦੇ ਦਰ ਉੱਤੇ ਜੋਗੀ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਪਾਣੀ ਭਰਨ ਦਾ ਬਿੰਬ ਰੱਖਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਉਸ ਨੂੰ ਸੇਵਾ ਜਾਂ ਹਾਜ਼ਰੀ ਤੱਕ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'The second pair multiplies scripture, learned authority and creator-deities through Vedas, Vyasas and Brahmas. Their ceaseless net net does not end the praise; acknowledgement of immeasurability is itself their act of praise.',
   'ਅਗਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਵੇਦਾਂ, ਬਿਆਸਾਂ ਅਤੇ ਬ੍ਰਹਮਿਆਂ ਰਾਹੀਂ ਗ੍ਰੰਥ, ਵਿਦਵਤਾ ਅਤੇ ਰਚਨਹਾਰ-ਦੇਵਤਿਆਂ ਨੂੰ ਅਨੇਕ ਕਰਦੀਆਂ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਨਿਸ ਦਿਨ ਨੇਤ ਨੇਤ ਉਸਤਤ ਖਤਮ ਨਹੀਂ ਕਰਦਾ; ਬੇਅੰਤਤਾ ਮੰਨਣਾ ਹੀ ਉਨ੍ਹਾਂ ਦੀ ਉਸਤਤ ਹੈ।',
   'Both commentaries read the numerical abundance as immense multiplicity within praise. The stanza is not presented as a census of heavenly beings. Water-bearer and doorway images are more specific than saying that all are small: they place acknowledged greatness in service. The Padhri sequence closes by returning the learner from its descriptions to the limit of exhaustive description.',
   'ਦੋਵੇਂ ਟੀਕੇ ਗਿਣਤੀ ਦੀ ਬਹੁਤਾਤ ਨੂੰ ਉਸਤਤ ਵਿੱਚ ਵਿਸ਼ਾਲ ਅਨੇਕਤਾ ਕਰਦੇ ਹਨ। ਛੰਦ ਨੂੰ ਦੇਵਤਿਆਂ ਦੀ ਮਰਦਮਸ਼ੁਮਾਰੀ ਵਜੋਂ ਨਹੀਂ ਦਿੱਤਾ। ਪਾਨਿਹਾਰ ਅਤੇ ਦਰ ਦੇ ਬਿੰਬ ਸਾਰੇ ਛੋਟੇ ਹਨ ਕਹਿਣ ਨਾਲੋਂ ਖ਼ਾਸ ਹਨ: ਇਹ ਮੰਨੀ ਵਡਿਆਈ ਨੂੰ ਸੇਵਾ ਵਿੱਚ ਰੱਖਦੇ ਹਨ। ਪਾਧੜੀ ਲੜੀ ਆਪਣੇ ਵਰਣਨਾਂ ਤੋਂ ਸਿੱਖਣ ਵਾਲੇ ਨੂੰ ਪੂਰਾ ਘੇਰਨ ਵਾਲੇ ਵਰਣਨ ਦੀ ਹੱਦ ਵੱਲ ਵਾਪਸ ਲਿਆ ਕੇ ਮੁੱਕਦੀ ਹੈ।')

ch(243,'Giving that does not retreat','ਪਿੱਛੇ ਨਾ ਹਟਦੀ ਦਾਤ',
   'The compassionate One sustains the lowly and protects the saintly, while overcoming their enemies. Care reaches birds, animals, mountains, serpents and rulers; even seeing wrongdoing does not exhaust this giving.',
   'ਦਇਆਲ ਇੱਕ ਦੀਨਾਂ ਨੂੰ ਪਾਲਦਾ ਅਤੇ ਸੰਤਾਂ ਦੀ ਰੱਖਿਆ ਕਰਦਾ, ਨਾਲ ਉਨ੍ਹਾਂ ਦੇ ਵੈਰੀਆਂ ਨੂੰ ਹਰਾਉਂਦਾ ਹੈ। ਸੰਭਾਲ ਪੰਛੀਆਂ, ਪਸ਼ੂਆਂ, ਪਰਬਤਾਂ, ਸੱਪਾਂ ਅਤੇ ਰਾਜਿਆਂ ਤੱਕ ਹੈ; ਦੋਖ ਵੇਖ ਕੇ ਵੀ ਦਾਤ ਮੁੱਕਦੀ ਨਹੀਂ।',
   'The first row balances daily care with the rescue of saints and the defeat of ganiman, enemies. The next lists very different beings and even mountains, then says that all are sustained at every time. The variety makes the scope of provision concrete.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਨਿੱਤ ਦੀ ਪਾਲਣਾ ਨੂੰ ਸੰਤਾਂ ਦੇ ਉੱਧਾਰ ਅਤੇ ਗਨੀਮਨ, ਵੈਰੀਆਂ, ਦੀ ਹਾਰ ਨਾਲ ਰੱਖਦੀ ਹੈ। ਅਗਲੀ ਵੱਖ-ਵੱਖ ਜੀਵਾਂ ਅਤੇ ਪਰਬਤਾਂ ਤੱਕ ਦੀ ਸੂਚੀ ਦੇ ਕੇ ਹਰ ਵੇਲੇ ਸਭ ਦੀ ਪ੍ਰਤਿਪਾਲਣਾ ਕਹਿੰਦੀ ਹੈ। ਭਿੰਨਤਾ ਦਾਤ ਦੇ ਖੇਤਰ ਨੂੰ ਠੋਸ ਕਰਦੀ ਹੈ।',
   'Water and land receive nurture without a calculation that first withholds life’s provision. The final row calls the giver compassionate to the lowly and a treasury of mercy, then emphasizes continuing to give despite seeing dokhan. Harbans Singh reads that final term through enemies; Sardara Singh through wrongdoers and their sins.',
   'ਜਲ-ਥਲ ਨੂੰ ਐਸੇ ਹਿਸਾਬ ਤੋਂ ਬਿਨਾ ਪਾਲਣਾ ਮਿਲਦੀ ਹੈ ਜੋ ਪਹਿਲਾਂ ਜੀਵਨ ਦੀ ਰਸਦ ਰੋਕ ਦੇਵੇ। ਅੰਤਲੀ ਪੰਕਤੀ ਦਾਤੇ ਨੂੰ ਦੀਨ ਦਇਆਲ ਅਤੇ ਦਇਆ ਨਿਧਿ ਕਹਿ ਕੇ ਦੋਖਨ ਵੇਖਦਿਆਂ ਵੀ ਦਿੰਦੇ ਰਹਿਣ ਉੱਤੇ ਜ਼ੋਰ ਕਰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅੰਤਲਾ ਪਦ ਵੈਰੀਆਂ ਰਾਹੀਂ, ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਸ਼ੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਪਾਪਾਂ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ।',
   'The witnesses also differ at ਕਲ ਕੇ: Harbans Singh explains past or future deeds, whereas Sardara Singh prints ਕਲਿ and speaks of Kali-age beings. Neither expansion replaces the pinned wording. Their shared emphasis is continued sustenance, not denial that actions matter. The stanza distinguishes the giver’s awareness of evil from an angry refusal to nourish; that distinction should survive in both the simple teaching and the lexical discussion.',
   'ਕਲ ਕੇ ਉੱਤੇ ਵੀ ਗਵਾਹ ਵੱਖ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਬੀਤੇ ਜਾਂ ਆਉਣ ਵਾਲੇ ਕਰਮ ਖੋਲ੍ਹਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਕਲਿ ਛਾਪ ਕੇ ਕਲਜੁਗੀ ਜੀਵਾਂ ਦੀ ਗੱਲ ਕਰਦੇ ਹਨ। ਕੋਈ ਵਿਸਤਾਰ ਮੂਲ ਲਿਖਤ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦਾ। ਸਾਂਝਾ ਜ਼ੋਰ ਚੱਲਦੀ ਪਾਲਣਾ ਹੈ, ਕਰਮਾਂ ਦੀ ਮਹੱਤਤਾ ਦਾ ਨਕਾਰ ਨਹੀਂ। ਛੰਦ ਦਾਤੇ ਦੇ ਬੁਰਾਈ ਜਾਣਨ ਨੂੰ ਗੁੱਸੇ ਨਾਲ ਰਸਦ ਰੋਕਣ ਤੋਂ ਵੱਖ ਰੱਖਦਾ ਹੈ; ਇਹ ਭੇਦ ਸੌਖੀ ਸਿੱਖਿਆ ਅਤੇ ਸ਼ਬਦੀ ਚਰਚਾ ਦੋਵਾਂ ਵਿੱਚ ਰਹਿਣਾ ਚਾਹੀਦਾ ਹੈ।')

ch(244,'Power that does not cancel provision','ਉਹ ਬਲ ਜੋ ਰੋਜ਼ੀ ਨਹੀਂ ਰੋਕਦਾ',
   'The One destroys hostile forces and protects complete love. Even Vishnu and sacred books cannot reach the full mystery, yet the giver who knows every secret does not cut off living beings’ sustenance in anger.',
   'ਇੱਕ ਵੈਰੀ ਬਲਾਂ ਦਾ ਨਾਸ ਕਰਦਾ ਅਤੇ ਪੂਰੇ ਪ੍ਰੇਮ ਨੂੰ ਸੰਭਾਲਦਾ ਹੈ। ਵਿਸ਼ਨੂੰ ਅਤੇ ਧਾਰਮਿਕ ਪੁਸਤਕਾਂ ਵੀ ਪੂਰਾ ਭੇਦ ਨਹੀਂ ਪਾਉਂਦੀਆਂ; ਫਿਰ ਵੀ ਸਭ ਗੁਪਤ ਗੱਲਾਂ ਜਾਣਦਾ ਦਾਤਾ ਗੁੱਸੇ ਵਿੱਚ ਜੀਵਾਂ ਦੀ ਰੋਜ਼ੀ ਨਹੀਂ ਰੋਕਦਾ।',
   'The opening burns suffering and fault or their hostile bearers, then crushes wicked armies in an instant. What seemed unbreakable is broken, while complete loving attachment is cherished. Strength and preservation of love occur in the same pair of rows.',
   'ਸ਼ੁਰੂ ਦੁੱਖ-ਦੋਖ ਜਾਂ ਉਨ੍ਹਾਂ ਦੇ ਵੈਰੀ ਕਾਰਕ ਸਾੜ ਕੇ ਦੁਸ਼ਟ ਦਲਾਂ ਨੂੰ ਪਲ ਵਿੱਚ ਮਥਦਾ ਹੈ। ਅਟੁੱਟ ਜਾਪਦਾ ਟੁੱਟਦਾ ਹੈ, ਪਰ ਪੂਰਨ ਪ੍ਰੇਮ ਦੀ ਪ੍ਰੀਤ ਸੰਭਾਲੀ ਹੈ। ਬਲ ਅਤੇ ਪ੍ਰੇਮ ਦੀ ਰੱਖਿਆ ਇੱਕੋ ਜੋੜੀਆਂ ਪੰਕਤੀਆਂ ਵਿੱਚ ਆਉਂਦੇ ਹਨ।',
   'Padmapati in the third row is taken by both running explanations as Vishnu, who cannot reach the One’s end. Vedas and kateb acknowledge the inaccessible mystery. Raziq, the provider, sees the hidden state of beings without withdrawing their daily livelihood through wrath.',
   'ਤੀਜੀ ਪੰਕਤੀ ਦਾ ਪਦਮਾਪਤਿ ਦੋਵਾਂ ਚੱਲਦੇ ਅਰਥਾਂ ਵਿੱਚ ਵਿਸ਼ਨੂੰ ਹੈ, ਜੋ ਇੱਕ ਦਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦਾ। ਵੇਦ ਅਤੇ ਕਤੇਬ ਅਪਹੁੰਚ ਭੇਦ ਮੰਨਦੇ ਹਨ। ਰਾਜਕ, ਰੋਜ਼ੀ-ਦਾਤਾ, ਜੀਵਾਂ ਦੀ ਗੁਪਤ ਹਾਲਤ ਵੇਖਦਾ ਹੈ ਪਰ ਰੋਸ ਨਾਲ ਉਨ੍ਹਾਂ ਦੀ ਨਿੱਤ ਦੀ ਰੋਜ਼ੀ ਨਹੀਂ ਹਟਾਉਂਦਾ।',
   'Harbans Singh explains dokhan here through harmful enemies, while Sardara Singh gives sins; both retain the closing refusal to stop provision. Padmapati must be read at its actual grammatical position: here it is the limited seeker of the One’s far shore, unlike the Divine address in 245. The stanza therefore cannot be summarized by attaching one fixed referent to every recurrence of the title.',
   'ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਦੋਖਨ ਨੂੰ ਦੁੱਖਦਾਈ ਵੈਰੀਆਂ ਰਾਹੀਂ ਕਰਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਪਾਪਾਂ ਰਾਹੀਂ; ਦੋਵੇਂ ਅੰਤ ਦਾ ਰੋਜ਼ੀ ਨਾ ਰੋਕਣਾ ਰੱਖਦੇ ਹਨ। ਪਦਮਾਪਤਿ ਆਪਣੀ ਅਸਲ ਵਿਆਕਰਨਕ ਥਾਂ ਉੱਤੇ ਪੜ੍ਹਨਾ ਹੈ: ਇੱਥੇ ਉਹ ਇੱਕ ਦਾ ਪਾਰ ਲੱਭਦਾ ਸੀਮਿਤ ਖੋਜੀ ਹੈ, 245 ਦੇ ਰੱਬੀ ਸੰਬੋਧਨ ਤੋਂ ਵੱਖ। ਇਸ ਲਈ ਇਸ ਖ਼ਿਤਾਬ ਦੀ ਹਰ ਮੌਜੂਦਗੀ ਨੂੰ ਇੱਕੋ ਅਟੱਲ ਹਸਤੀ ਲਾ ਕੇ ਛੰਦ ਦਾ ਸਾਰ ਨਹੀਂ ਬਣ ਸਕਦਾ।')

ch(245,'Complete love beyond proud calculation','ਹੰਕਾਰੀ ਲੇਖੇ ਤੋਂ ਪਰੇ ਪੂਰਨ ਪ੍ਰੇਮ',
   'All creatures and all times belong to the Creator. Devas, daityas and learned calculation fail through pride and limitation; the stanza asks who has attained the beloved Lord without complete love.',
   'ਸਾਰੇ ਜੀਵ ਅਤੇ ਸਾਰੇ ਕਾਲ ਕਰਤੇ ਦੇ ਹਨ। ਦੇਵਤੇ, ਦੈਤ ਅਤੇ ਵਿਦਵਤਾ ਦਾ ਲੇਖਾ ਹੰਕਾਰ ਅਤੇ ਹੱਦ ਕਾਰਨ ਥੱਕਦੇ ਹਨ; ਛੰਦ ਪੁੱਛਦਾ ਹੈ ਕਿ ਪੂਰਨ ਪ੍ਰੇਮ ਬਿਨਾ ਪਿਆਰਾ ਪ੍ਰਭੂ ਕਿਸ ਨੇ ਪਾਇਆ ਹੈ।',
   'Insects, winged creatures, deer and serpents stand with past, future and present as the Creator’s making. Devas and adevas are then described as exhausted by ahammev, self-asserting pride, without discovering the mystery.',
   'ਕੀੜੇ, ਪਤੰਗੇ, ਹਿਰਨ ਅਤੇ ਸੱਪ ਭੂਤ, ਭਵਿੱਖ ਅਤੇ ਵਰਤਮਾਨ ਨਾਲ ਕਰਤੇ ਦੀ ਰਚਨਾ ਹਨ। ਫਿਰ ਦੇਵਤੇ ਅਤੇ ਅਦੇਵ ਅਹੰਮੇਵ, ਆਪਣੀ ਮੈਂ ਦੀ ਜ਼ਿੱਦ, ਵਿੱਚ ਖਪਦੇ ਅਤੇ ਭੇਦ ਨਾ ਪਾਉਂਦੇ ਦੱਸੇ ਹਨ।',
   'Vedas, Puranas, kateb and Quran cannot capture the One by completing an account. The final question makes complete love decisive and asks about attaining with honour. Here Harbans Singh and Sardara Singh explain Padmapati as the Divine Lord addressed by the stanza.',
   'ਵੇਦ, ਪੁਰਾਨ, ਕਤੇਬ ਅਤੇ ਕੁਰਾਨ ਪੂਰਾ ਹਿਸਾਬ ਲਾ ਕੇ ਇੱਕ ਨੂੰ ਹੱਥ ਨਹੀਂ ਕਰ ਸਕਦੇ। ਅੰਤਲਾ ਸਵਾਲ ਪੂਰਨ ਪ੍ਰੇਮ ਨੂੰ ਕੇਂਦਰ ਕਰਦਾ ਅਤੇ ਪਤਿ ਨਾਲ ਪਾਉਣ ਬਾਰੇ ਪੁੱਛਦਾ ਹੈ। ਇੱਥੇ ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਪਦਮਾਪਤਿ ਨੂੰ ਛੰਦ ਦੇ ਸੰਬੋਧਿਤ ਪ੍ਰਭੂ ਵਜੋਂ ਖੋਲ੍ਹਦੇ ਹਨ।',
   'The poem critiques the attempt to possess the Divine through pride or exhaustive accounting, rather than making study itself worthless. The local Padmapati referent changes from the Vishnu who fails to find the end in 244 to the Lord sought in love here. Both commentaries support that contextual shift. Preserving it makes the culminating question intelligible without flattening the repeated title into one borrowed definition.',
   'ਕਾਵਿ ਹੰਕਾਰ ਜਾਂ ਪੂਰਾ ਲੇਖਾ ਲਾ ਕੇ ਪ੍ਰਭੂ ਨੂੰ ਮਾਲਕੀ ਵਿੱਚ ਲੈਣ ਦਾ ਜਤਨ ਆਲੋਚਦਾ ਹੈ; ਪੜ੍ਹਾਈ ਨੂੰ ਆਪਣੇ ਆਪ ਵਿਅਰਥ ਨਹੀਂ ਕਰਦਾ। ਸਥਾਨਕ ਪਦਮਾਪਤਿ ਦਾ ਸੰਕੇਤ 244 ਵਿੱਚ ਪਾਰ ਨਾ ਪਾਉਣ ਵਾਲੇ ਵਿਸ਼ਨੂੰ ਤੋਂ ਇੱਥੇ ਪ੍ਰੇਮ ਵਿੱਚ ਲੱਭੇ ਪ੍ਰਭੂ ਵੱਲ ਬਦਲਦਾ ਹੈ। ਦੋਵੇਂ ਟੀਕੇ ਇਸ ਸੰਦਰਭਕ ਬਦਲਾਅ ਨੂੰ ਆਧਾਰ ਦਿੰਦੇ ਹਨ। ਇਸ ਨੂੰ ਰੱਖਣ ਨਾਲ ਅੰਤਲਾ ਸਵਾਲ ਸਮਝ ਆਉਂਦਾ ਹੈ ਅਤੇ ਦੁਹਰਾਇਆ ਖ਼ਿਤਾਬ ਉਧਾਰੀ ਇੱਕੋ ਪਰਿਭਾਸ਼ਾ ਨਹੀਂ ਬਣਦਾ।')

ch(246,'Beyond time, sustaining every life','ਕਾਲ ਤੋਂ ਪਰੇ, ਸਭ ਜੀਵਾਂ ਦਾ ਭਰਤਾ',
   'The primal One is infinite, unfathomable and fearless through past, present and future. Without stain or decay, the Creator and dissolver sustains life in water and on land and shows mercy to the lowly.',
   'ਆਦਿ ਇੱਕ ਅਨੰਤ, ਅਗਾਧ ਅਤੇ ਭੂਤ-ਵਰਤਮਾਨ-ਭਵਿੱਖ ਵਿੱਚ ਨਿਡਰ ਹੈ। ਦਾਗ਼ ਅਤੇ ਨਾਸ ਤੋਂ ਪਰੇ ਕਰਤਾ-ਹਰਤਾ ਜਲ-ਥਲ ਦੇ ਜੀਵ ਪਾਲਦਾ ਅਤੇ ਦੀਨਾਂ ਉੱਤੇ ਦਇਆ ਕਰਦਾ ਹੈ।',
   'The first row gathers beginning, infinity, depth and advaikh, followed by freedom from fear across the three times. The next denies an end, a finite soul’s limitation, stain, fault, piercing and decay. Anaatam is retained as a difficult term rather than ignored.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਆਦਿ, ਅਨੰਤ, ਅਗਾਧ ਅਤੇ ਅਦ੍ਵੈਖ ਲੈ ਕੇ ਤਿੰਨਾਂ ਕਾਲਾਂ ਵਿੱਚ ਭੈ-ਰਹਿਤਤਾ ਦਿੰਦੀ ਹੈ। ਅਗਲੀ ਅੰਤ, ਸੀਮਿਤ ਜੀਵਾਤਮਾ ਦੀ ਹੱਦ, ਦਾਗ਼, ਦੋਖ, ਛੇਦ ਅਤੇ ਛਿੱਜਣ ਨੂੰ ਨਕਾਰਦੀ ਹੈ। ਅਨਾਤਮ ਔਖਾ ਪਦ ਹੋਣ ਕਰਕੇ ਗੁਆਇਆ ਨਹੀਂ, ਰੱਖਿਆ ਹੈ।',
   'The One creates and removes living forms and is their nourisher in water and land. The final row calls this same presence merciful to the lowly, a source of compassion and beautiful in its qualities. Transcendent language ends in care.',
   'ਇੱਕ ਜੀਵ-ਰੂਪ ਪੈਦਾ ਕਰਦਾ ਅਤੇ ਹਟਾਉਂਦਾ, ਜਲ-ਥਲ ਵਿੱਚ ਉਨ੍ਹਾਂ ਦਾ ਭਰਤਾ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਉਸੇ ਹਾਜ਼ਰੀ ਨੂੰ ਦੀਨ ਦਇਆਲ, ਦਇਆ ਦਾ ਸਰੋਤ ਅਤੇ ਗੁਣਾਂ ਵਿੱਚ ਸੁੰਦਰ ਆਖਦੀ ਹੈ। ਹੱਦਾਂ ਤੋਂ ਪਰੇ ਦੀ ਬੋਲੀ ਸੰਭਾਲ ਉੱਤੇ ਮੁੱਕਦੀ ਹੈ।',
   'Sardara Singh glosses advaikh through absence of enmity or envy; Harbans Singh’s local running arth instead includes freedom from suffering. For anaatam, both give an atma-absence gloss, while Harbans explicitly explains that the One is not a finite jeev. The draft uses that qualification so the word is not turned into an unrelated modern claim about spiritual nonexistence. The printed wording and the differing local expansions remain visible.',
   'ਸਰਦਾਰਾ ਸਿੰਘ ਅਦ੍ਵੈਖ ਨੂੰ ਵੈਰ ਜਾਂ ਈਰਖਾ ਤੋਂ ਰਹਿਤ ਕਰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਚੱਲਦਾ ਅਰਥ ਇਸ ਥਾਂ ਦੁੱਖ ਤੋਂ ਰਹਿਤਤਾ ਲੈਂਦਾ ਹੈ। ਅਨਾਤਮ ਲਈ ਦੋਵੇਂ ਆਤਮਾ-ਰਹਿਤ ਅਰਥ ਦਿੰਦੇ ਹਨ, ਪਰ ਹਰਬੰਸ ਸਪਸ਼ਟ ਕਰਦੇ ਹਨ ਕਿ ਇੱਕ ਸੀਮਿਤ ਜੀਵ ਨਹੀਂ। ਖਰੜਾ ਉਹ ਯੋਗਤਾ ਵਰਤਦਾ ਹੈ ਤਾਂ ਜੋ ਪਦ ਆਤਮਕ ਹੋਂਦ ਨਾ ਹੋਣ ਦਾ ਅਸੰਬੰਧਤ ਆਧੁਨਿਕ ਦਾਅਵਾ ਨਾ ਬਣੇ। ਛਪੇ ਪਦ ਅਤੇ ਵੱਖ ਸਥਾਨਕ ਵਿਸਤਾਰ ਦਿੱਸਦੇ ਹਨ।')

ch(247,'Care for the knowing and unknowing','ਜਾਣਦੇ ਅਤੇ ਅਣਜਾਣ ਦੀ ਸੰਭਾਲ',
   'Free from passion, illness, sorrow and fear, the One loves all without a private body or attachment. Giving reaches the knowing and unknowing, earth and sky; the hearer is asked why they waver when this care remembers them.',
   'ਕਾਮ, ਰੋਗ, ਸੋਗ ਅਤੇ ਡਰ ਤੋਂ ਪਰੇ ਇੱਕ ਨਿੱਜੀ ਦੇਹ ਜਾਂ ਮੋਹ ਤੋਂ ਬਿਨਾ ਸਭ ਨਾਲ ਸਨੇਹ ਕਰਦਾ ਹੈ। ਦਾਤ ਜਾਣਦੇ-ਅਣਜਾਣ, ਧਰਤੀ-ਅਕਾਸ਼ ਤੱਕ ਹੈ; ਸੁਣਨ ਵਾਲੇ ਨੂੰ ਪੁੱਛਿਆ ਹੈ ਕਿ ਇਹ ਸੰਭਾਲ ਉਸ ਦੀ ਸੁਧ ਲੈਂਦੀ ਹੈ ਤਾਂ ਉਹ ਡੋਲਦਾ ਕਿਉਂ ਹੈ।',
   'The opening denies desire, anger, greed, attachment, sickness, grief, enjoyment’s compulsion and fear. Deh bihin is immediately followed by sneh sabho tan: absence of a personal body does not mean absence of affection for beings. The next words deny possessive attachment and a private dwelling.',
   'ਸ਼ੁਰੂ ਕਾਮ, ਕ੍ਰੋਧ, ਲੋਭ, ਮੋਹ, ਰੋਗ, ਸੋਗ, ਭੋਗ ਦੀ ਮੁਹਤਾਜੀ ਅਤੇ ਭੈ ਨਕਾਰਦਾ ਹੈ। ਦੇਹ ਬਿਹੀਨ ਪਿੱਛੋਂ ਤੁਰੰਤ ਸਨੇਹ ਸਭੋ ਤਨ ਹੈ: ਆਪਣੀ ਦੇਹ ਨਾ ਹੋਣਾ ਜੀਵਾਂ ਲਈ ਸਨੇਹ ਨਾ ਹੋਣਾ ਨਹੀਂ। ਅਗਲੇ ਪਦ ਮਲਕੀਅਤੀ ਨੇਹ ਅਤੇ ਨਿੱਜਾ ਘਰ ਨਕਾਰਦੇ ਹਨ।',
   'The giver provides to jan and ajan and to those of earth and sky. Harbans Singh’s running arth applies jan/ajan to the wise and foolish, while Sardara Singh emphasizes conscious and inert existence. The closing direct question reassures the addressed person that the beautiful Lord takes their care.',
   'ਦਾਤਾ ਜਾਨ ਅਤੇ ਅਜਾਨ ਨੂੰ, ਧਰਤੀ ਅਤੇ ਅਕਾਸ਼ ਵਾਲਿਆਂ ਨੂੰ ਦਿੰਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਜਾਨ/ਅਜਾਨ ਨੂੰ ਸਿਆਣੇ ਅਤੇ ਮੂਰਖ ਲੈਂਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਚੇਤਨ ਅਤੇ ਜੜ੍ਹ ਹੋਂਦ ਉੱਤੇ ਜ਼ੋਰ ਕਰਦੇ ਹਨ। ਅੰਤਲਾ ਸਿੱਧਾ ਸਵਾਲ ਸੰਬੋਧਿਤ ਨੂੰ ਧੀਰਜ ਦਿੰਦਾ ਹੈ ਕਿ ਸੁੰਦਰ ਪ੍ਰਭੂ ਉਸ ਦੀ ਸੁਧ ਲੈਂਦਾ ਹੈ।',
   'The printed witnesses use ਅਛੇ at the end of the second row and explain namelessness, whereas the pinned row has ਅਛੈ. That exact form difference is disclosed rather than silently normalized. Jan/ajan likewise has genuinely different local expansions. The shared structure is care extending beyond the recipient’s status, followed by a call away from wavering; it does not make worldly ease a test of anyone’s faith.',
   'ਛਪੇ ਗਵਾਹ ਦੂਜੀ ਪੰਕਤੀ ਦੇ ਅੰਤ ਅਛੇ ਵਰਤ ਕੇ ਨਾਂ-ਰਹਿਤਤਾ ਕਰਦੇ ਹਨ, ਜਦਕਿ ਮੂਲ ਅਛੈ ਹੈ। ਇਹ ਸਹੀ ਰੂਪ-ਭੇਦ ਦੱਸਿਆ ਹੈ, ਚੁੱਪਚਾਪ ਇਕਸਾਰ ਨਹੀਂ ਕੀਤਾ। ਜਾਨ/ਅਜਾਨ ਦੇ ਵੀ ਸਥਾਨਕ ਵਿਸਤਾਰ ਵੱਖ ਹਨ। ਸਾਂਝੀ ਬਣਤਰ ਪ੍ਰਾਪਤਕਰਤਾ ਦੇ ਦਰਜੇ ਤੋਂ ਪਰੇ ਪਹੁੰਚਦੀ ਸੰਭਾਲ ਅਤੇ ਫਿਰ ਡੋਲਣ ਤੋਂ ਮੁੜਨ ਦੀ ਸੱਦ ਹੈ; ਸੰਸਾਰੀ ਸੁਖ ਕਿਸੇ ਦੀ ਸ਼ਰਧਾ ਦਾ ਇਮਤਿਹਾਨ ਨਹੀਂ ਬਣਦਾ।')

ch(248,'Protection from the womb onward','ਗਰਭ ਤੋਂ ਹੀ ਰੱਖਿਆ',
   'The stanza praises the One’s protection against sickness, sorrow and danger, even when enemies strike. Its final image reaches back to the mother’s womb, where care precedes the child’s own power to act.',
   'ਛੰਦ ਰੋਗ, ਸੋਗ ਅਤੇ ਸੰਕਟ ਤੋਂ ਇੱਕ ਦੀ ਰੱਖਿਆ ਦੀ ਉਸਤਤ ਕਰਦਾ ਹੈ, ਵੈਰੀ ਦੇ ਵਾਰ ਵੇਲੇ ਵੀ। ਅੰਤਲਾ ਬਿੰਬ ਮਾਂ ਦੇ ਗਰਭ ਤੱਕ ਜਾਂਦਾ ਹੈ, ਜਿੱਥੇ ਸੰਭਾਲ ਬੱਚੇ ਦੀ ਆਪਣੀ ਕਰਨੀ ਦੀ ਸਮਰੱਥਾ ਤੋਂ ਪਹਿਲਾਂ ਹੈ।',
   'The opening names illness, grief and jal jogan as dangers from which the Divine saves in many ways. The next row describes enemies making repeated attacks yet no wound reaching the protected body. This is the stanza’s emphatic language of shelter.',
   'ਸ਼ੁਰੂ ਰੋਗ, ਸੋਗ ਅਤੇ ਜਲ ਜੋਗਨ ਨੂੰ ਉਹ ਸੰਕਟ ਲੈਂਦਾ ਹੈ ਜਿਨ੍ਹਾਂ ਤੋਂ ਪ੍ਰਭੂ ਅਨੇਕ ਢੰਗਾਂ ਨਾਲ ਬਚਾਉਂਦਾ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਵੈਰੀ ਦੇ ਮੁੜਦੇ ਵਾਰ ਦੱਸਦੀ, ਪਰ ਰੱਖੇ ਤਨ ਉੱਤੇ ਇੱਕ ਵੀ ਘਾਉ ਨਾ ਪਹੁੰਚਣਾ ਕਹਿੰਦੀ ਹੈ। ਇਹ ਛੰਦ ਦੀ ਪਨਾਹ ਬਾਰੇ ਜ਼ੋਰਦਾਰ ਬੋਲੀ ਹੈ।',
   'The protective hand also prevents the mass of sins from touching the protected one. The final address asks what further example is needed: the same care protects within the covering of the womb. The sequence moves from public danger to the earliest hidden dependence of life.',
   'ਰੱਖਿਆ ਦਾ ਹੱਥ ਪਾਪਾਂ ਦੇ ਸਮੂਹ ਨੂੰ ਵੀ ਨੇੜੇ ਨਹੀਂ ਲੱਗਣ ਦਿੰਦਾ। ਅੰਤਲਾ ਸੰਬੋਧਨ ਪੁੱਛਦਾ ਹੈ ਕਿ ਹੋਰ ਕੀ ਮਿਸਾਲ ਦੱਸੀਏ: ਉਹੀ ਸੰਭਾਲ ਗਰਭ ਦੇ ਪਰਦੇ ਵਿੱਚ ਬਚਾਉਂਦੀ ਹੈ। ਚਾਲ ਬਾਹਰਲੇ ਸੰਕਟ ਤੋਂ ਜੀਵਨ ਦੀ ਪਹਿਲੀ ਗੁਪਤ ਨਿਰਭਰਤਾ ਵੱਲ ਜਾਂਦੀ ਹੈ।',
   'Jal jogan is not explained alike: Harbans Singh reads spirit beings or churels, while Sardara Singh reads water-dwelling creatures. Both alternatives remain attributed. The absolute protection images express devotional trust in the passage; the lesson does not convert them into a practical guarantee that a person can ignore illness or injury. The womb image emphasizes received care, rather than assigning fault to anyone who suffers.',
   'ਜਲ ਜੋਗਨ ਦੇ ਅਰਥ ਇੱਕੋ ਨਹੀਂ: ਹਰਬੰਸ ਸਿੰਘ ਜਲ-ਜੋਗਣਾਂ ਜਾਂ ਚੁੜੇਲਾਂ ਲੈਂਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਜਲ ਦੇ ਜੀਵ। ਦੋਵੇਂ ਵਿਕਲਪ ਨਾਂ-ਸਹਿਤ ਹਨ। ਪੂਰਨ ਰੱਖਿਆ ਦੇ ਬਿੰਬ ਪਾਠ ਵਿੱਚ ਭਗਤੀ ਦਾ ਭਰੋਸਾ ਦੱਸਦੇ ਹਨ; ਸਿੱਖਿਆ ਉਨ੍ਹਾਂ ਨੂੰ ਰੋਗ ਜਾਂ ਸੱਟ ਅਣਡਿੱਠੀ ਕਰਨ ਦੀ ਅਮਲੀ ਜ਼ਾਮਨੀ ਨਹੀਂ ਬਣਾਉਂਦੀ। ਗਰਭ ਦਾ ਬਿੰਬ ਮਿਲੀ ਸੰਭਾਲ ਉੱਤੇ ਹੈ, ਦੁੱਖ ਭੋਗਦੇ ਕਿਸੇ ਨੂੰ ਦੋਸ਼ੀ ਕਰਨ ਉੱਤੇ ਨਹੀਂ।')

ch(249,'Every realm bows, no search possesses','ਹਰ ਲੋਕ ਨਮਦਾ, ਕੋਈ ਖੋਜ ਵੱਸ ਨਹੀਂ ਕਰਦੀ',
   'Yakshas, serpents, daityas and devas bow before the One across earth, sky and the depths. Even tireless seekers cannot hold the Divine’s full greatness within their grasp.',
   'ਜੱਛ, ਸੱਪ, ਦੈਤ ਅਤੇ ਦੇਵਤੇ ਧਰਤੀ, ਅਕਾਸ਼ ਅਤੇ ਨੀਵਾਣਾਂ ਵਿੱਚ ਇੱਕ ਅੱਗੇ ਨਮਦੇ ਹਨ। ਅਥੱਕ ਖੋਜੀ ਵੀ ਪ੍ਰਭੂ ਦੀ ਪੂਰੀ ਵਡਿਆਈ ਆਪਣੀ ਪਕੜ ਵਿੱਚ ਨਹੀਂ ਲੈ ਸਕਦੇ।',
   'The first two rows gather different classes of beings as worshippers, then name the realms where they bow. The repeated pair of yakshas and serpents helps join the list of beings with the list of places.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਜੀਵਾਂ ਦੇ ਵੱਖ ਵਰਗ ਉਪਾਸਕ ਵਜੋਂ ਇਕੱਠੇ ਕਰਦੀਆਂ, ਫਿਰ ਉਹ ਲੋਕ ਗਿਣਦੀਆਂ ਹਨ ਜਿੱਥੇ ਉਹ ਨਮਦੇ ਹਨ। ਜੱਛ ਅਤੇ ਸੱਪ ਦਾ ਮੁੜਦਾ ਜੋੜ ਜੀਵਾਂ ਦੀ ਸੂਚੀ ਨੂੰ ਥਾਵਾਂ ਦੀ ਸੂਚੀ ਨਾਲ ਜੋੜਦਾ ਹੈ।',
   'The third row says that even the limit of Divine splendour cannot be reached; the Vedas answer with neti. The final row shows seekers and devas exhausted by searching, yet Hari does not become an object held in the hand.',
   'ਤੀਜੀ ਪੰਕਤੀ ਕਹਿੰਦੀ ਹੈ ਕਿ ਪ੍ਰਭਾ ਦਾ ਪਾਰ ਵੀ ਨਹੀਂ ਪਾਇਆ ਜਾਂਦਾ; ਵੇਦ ਨੇਤਿ ਆਖਦੇ ਹਨ। ਅੰਤਲੀ ਖੋਜਦੇ ਖੋਜੀਆਂ ਅਤੇ ਦੇਵਤਿਆਂ ਨੂੰ ਥੱਕੇ ਦਿਖਾਉਂਦੀ ਹੈ, ਪਰ ਹਰਿ ਹੱਥ ਵਿੱਚ ਫੜੀ ਵਸਤੂ ਨਹੀਂ ਬਣਦਾ।',
   'Harbans Singh and Sardara Singh both interpret prabha here as greatness or splendour and the hand-image as failure to obtain the full mystery. Sardara adds a particular identification of yakshas with Indra’s court musicians; this is his gloss, not a new narrative asserted by the lesson. The stanza joins worship with epistemic humility: bowing does not depend on pretending that the One has been comprehensively captured.',
   'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਇੱਥੇ ਪ੍ਰਭਾ ਨੂੰ ਵਡਿਆਈ ਅਤੇ ਹੱਥ ਵਾਲੇ ਬਿੰਬ ਨੂੰ ਪੂਰਾ ਭੇਦ ਨਾ ਲੱਭਣਾ ਕਰਦੇ ਹਨ। ਸਰਦਾਰਾ ਜੱਛਾਂ ਦੀ ਇੰਦਰ ਦੀ ਸਭਾ ਦੇ ਵਾਜੰਤਰੀਆਂ ਨਾਲ ਖ਼ਾਸ ਪਛਾਣ ਵੀ ਦਿੰਦੇ ਹਨ; ਉਹ ਉਨ੍ਹਾਂ ਦਾ ਪਦਾਰਥ ਹੈ, ਸਿੱਖਿਆ ਦਾ ਨਵਾਂ ਕਥਾ-ਦਾਅਵਾ ਨਹੀਂ। ਛੰਦ ਨਮਨ ਨੂੰ ਜਾਣਨ ਦੀ ਨਿਮਰਤਾ ਨਾਲ ਜੋੜਦਾ ਹੈ: ਮੱਥਾ ਟੇਕਣ ਲਈ ਇਹ ਝੂਠਾ ਦਾਅਵਾ ਨਹੀਂ ਚਾਹੀਦਾ ਕਿ ਇੱਕ ਪੂਰਾ ਫੜ ਲਿਆ ਹੈ।')

ch(250,'Beyond famous knowers, toward contemplation','ਪ੍ਰਸਿੱਧ ਗਿਆਤਿਆਂ ਤੋਂ ਪਰੇ, ਧਿਆਨ ਵੱਲ',
   'Narad, Brahma, sages, Shiva and accomplished ascetics all praise or contemplate the One without finding a final limit. The hearer is invited to hold in mind the immeasurable radiance that fills the world.',
   'ਨਾਰਦ, ਬ੍ਰਹਮਾ, ਰਿਸ਼ੀ, ਸ਼ਿਵ ਅਤੇ ਸਿੱਧ ਸਭ ਇੱਕ ਨੂੰ ਗਾਉਂਦੇ ਜਾਂ ਧਿਆਉਂਦੇ ਹਨ, ਪਰ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦੇ। ਸੁਣਨ ਵਾਲੇ ਨੂੰ ਜਗਤ ਵਿੱਚ ਛਾਏ ਬੇਮਾਪ ਤੇਜ ਦਾ ਮਨ ਵਿੱਚ ਧਿਆਨ ਧਰਨ ਲਈ ਕਿਹਾ ਹੈ।',
   'The first row lists recognized voices of sacred praise: Narad, the four-faced one and Rumna rikh. Both commentators identify the last with Lomash Rishi. The next row places Vedas and kateb beside their inability to discover the whole mystery.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਧਾਰਮਿਕ ਉਸਤਤ ਦੇ ਮੰਨੇ ਸੁਰ ਗਿਣਦੀ ਹੈ: ਨਾਰਦ, ਚਤੁਰਾਨਨ ਅਤੇ ਰੁਮਨਾ ਰਿਖ। ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਅੰਤਲੇ ਦੀ ਪਛਾਣ ਲੋਮਸ਼ ਰਿਸ਼ੀ ਨਾਲ ਕਰਦੇ ਹਨ। ਅਗਲੀ ਵੇਦ ਅਤੇ ਕਤੇਬ ਨੂੰ ਪੂਰਾ ਭੇਦ ਨਾ ਲੱਭ ਸਕਣ ਨਾਲ ਰੱਖਦੀ ਹੈ।',
   'Uma-pati, Shiva, also cannot reach the far shore; siddhs, naths and the Sanak-related sages contemplate. The ending does not leave the listener passive: meditate on the One whose unmeasured power spreads through the whole world.',
   'ਉਮਾਪਤਿ, ਸ਼ਿਵ, ਵੀ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦਾ; ਸਿੱਧ, ਨਾਥ ਅਤੇ ਸਨਕ-ਸਬੰਧੀ ਮੁਨੀ ਧਿਆਉਂਦੇ ਹਨ। ਅੰਤ ਸੁਣਨ ਵਾਲੇ ਨੂੰ ਨਿਸ਼ਕਿਰਿਆ ਨਹੀਂ ਛੱਡਦਾ: ਉਸ ਇੱਕ ਦਾ ਧਿਆਨ ਧਰੋ ਜਿਸ ਦਾ ਅਮਿਤ ਬਲ ਸਾਰੇ ਜਗਤ ਵਿੱਚ ਛਾਇਆ ਹੈ।',
   'The named identifications of Rumna and Sanantan come from the local commentaries and remain attributed to them. The logic moves from the limits of even celebrated authorities to a positive invitation to attention. Thus “cannot find the end” does not mean “do not contemplate”; the stanza explicitly places contemplation after acknowledging the limit. It offers a mode of relationship rather than a claim of exhaustive mastery.',
   'ਰੁਮਨਾ ਅਤੇ ਸਨੰਤਨ ਦੀਆਂ ਨਾਂਵਾਲੀਆਂ ਪਛਾਣਾਂ ਸਥਾਨਕ ਟੀਕਿਆਂ ਤੋਂ ਹਨ ਅਤੇ ਉਨ੍ਹਾਂ ਨਾਲ ਹੀ ਜੋੜੀਆਂ ਹਨ। ਵਿਚਾਰ ਪ੍ਰਸਿੱਧ ਅਧਿਕਾਰੀਆਂ ਦੀ ਹੱਦ ਤੋਂ ਧਿਆਨ ਦੀ ਹਾਂ-ਪੱਖੀ ਸੱਦ ਵੱਲ ਜਾਂਦਾ ਹੈ। ਇਸ ਲਈ ਪਾਰ ਨਾ ਪਾਉਣਾ ਧਿਆਨ ਨਾ ਧਰੋ ਨਹੀਂ: ਛੰਦ ਹੱਦ ਮੰਨਣ ਪਿੱਛੋਂ ਸਪਸ਼ਟ ਧਿਆਨ ਰੱਖਦਾ ਹੈ। ਇਹ ਪੂਰਾ ਕਾਬੂ ਪਾਉਣ ਦੇ ਦਾਅਵੇ ਦੀ ਥਾਂ ਸਬੰਧ ਦਾ ਢੰਗ ਦਿੰਦਾ ਹੈ।')

ch(251,'What the unconfined One does not inherit','ਅਬੱਝ ਇੱਕ ਦੀਆਂ ਨਾ-ਵਿਰਸੀਆਂ ਹੱਦਾਂ',
   'Scriptures and rulers cannot exhaust the One’s mystery. Without a fixed appearance, kinship or grief, the primal and beginningless presence is contemplated as the source of liberation for families.',
   'ਗ੍ਰੰਥ ਅਤੇ ਰਾਜੇ ਇੱਕ ਦੇ ਭੇਦ ਦਾ ਅੰਤ ਨਹੀਂ ਪਾਉਂਦੇ। ਬੱਝੀ ਸ਼ਕਲ, ਸਾਕ ਅਤੇ ਸੋਗ ਤੋਂ ਪਰੇ ਆਦਿ-ਅਨਾਦਿ ਹਾਜ਼ਰੀ ਕੁਲਾਂ ਦੇ ਉੱਧਾਰ ਦੇ ਆਧਾਰ ਵਜੋਂ ਜਪੀ ਜਾਂਦੀ ਹੈ।',
   'The first two rows describe Vedas, Puranas, kateb, Quran and kings as exhausted in their attempt to know. The One remains anabhed and anachhed: the mystery cannot be fully penetrated or the presence cut apart.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਵੇਦ, ਪੁਰਾਨ, ਕਤੇਬ, ਕੁਰਾਨ ਅਤੇ ਰਾਜਿਆਂ ਨੂੰ ਜਾਣਨ ਦੇ ਜਤਨ ਵਿੱਚ ਥੱਕੇ ਦੱਸਦੀਆਂ ਹਨ। ਇੱਕ ਅਨਭੇਦ ਅਤੇ ਅਨਛੇਦ ਰਹਿੰਦਾ ਹੈ: ਭੇਦ ਪੂਰਾ ਵਿੰਨ੍ਹਿਆ ਅਤੇ ਹਾਜ਼ਰੀ ਟੁਕੜਿਆਂ ਵਿੱਚ ਵੰਡੀ ਨਹੀਂ ਜਾਂਦੀ।',
   'The third row denies raag, form, outline, colour, kinship and sorrow. The closing row names the primal, beginningless, unfathomable, undisguised and enmity-free One, then speaks of families being carried across through remembrance.',
   'ਤੀਜੀ ਪੰਕਤੀ ਰਾਗ, ਰੂਪ, ਰੇਖ, ਰੰਗ, ਸਾਕ ਅਤੇ ਸੋਗ ਨਕਾਰਦੀ ਹੈ। ਅੰਤਲੀ ਆਦਿ, ਅਨਾਦਿ, ਅਗਾਧ, ਅਭੇਖ ਅਤੇ ਅਦ੍ਵੈਖ ਇੱਕ ਦਾ ਨਾਂ ਲੈ ਕੇ ਜਪ ਰਾਹੀਂ ਕੁਲਾਂ ਤਾਰੇ ਜਾਣ ਦੀ ਗੱਲ ਕਰਦੀ ਹੈ।',
   'The last portion of row three is parsed differently. Harbans Singh’s arth affirms that the One always dwells with the addressed person, while Sardara Singh continues the negative series and denies a companion. The pinned ਨ ਸੰਗਿ ਤਿਹਾਰੇ remains unchanged; both readings are disclosed rather than silently harmonized. Sardara also reads the opening abhed with innumerable kings, while Harbans stresses the unknowable Divine. These local choices do not erase the stanza’s common movement toward remembrance.',
   'ਤੀਜੀ ਪੰਕਤੀ ਦਾ ਅੰਤ ਵੱਖ ਜੋੜਿਆ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਇੱਕ ਦੇ ਸੰਬੋਧਿਤ ਨਾਲ ਸਦਾ ਵੱਸਣ ਨੂੰ ਪੱਕਾ ਕਰਦਾ ਹੈ, ਜਦਕਿ ਸਰਦਾਰਾ ਸਿੰਘ ਨਕਾਰ-ਲੜੀ ਜਾਰੀ ਰੱਖ ਕੇ ਸਾਥੀ ਨਕਾਰਦੇ ਹਨ। ਮੂਲ ਨ ਸੰਗਿ ਤਿਹਾਰੇ ਅਬਦਲ ਹੈ; ਦੋਵੇਂ ਪੜ੍ਹਤਾਂ ਦੱਸੀਆਂ ਹਨ, ਚੁੱਪਚਾਪ ਮਿਲਾਈਆਂ ਨਹੀਂ। ਸਰਦਾਰਾ ਸ਼ੁਰੂ ਦਾ ਅਭੇਦ ਅਨੇਕ ਰਾਜਿਆਂ ਨਾਲ ਲੈਂਦੇ ਹਨ, ਹਰਬੰਸ ਅਪਹੁੰਚ ਰੱਬੀ ਭੇਦ ਉੱਤੇ ਜ਼ੋਰ ਕਰਦੇ ਹਨ। ਇਹ ਸਥਾਨਕ ਚੋਣਾਂ ਸਿਮਰਨ ਵੱਲ ਸਾਂਝੀ ਚਾਲ ਨਹੀਂ ਮਿਟਾਉਂਦੀਆਂ।')

ch(252,'Religious exertion without remembrance','ਸਿਮਰਨ ਬਿਨਾ ਧਾਰਮਿਕ ਜਤਨ',
   'Bathing at sacred places, giving, fasting, ascetic dress and yogic practice do not by themselves secure union with the beloved Lord. Without remembrance of the compassionate Timeless One, death still brings every such achievement to its limit.',
   'ਤੀਰਥ-ਇਸ਼ਨਾਨ, ਦਾਨ, ਵਰਤ, ਤਪਸੀ ਭੇਖ ਅਤੇ ਜੋਗ-ਸਾਧਨਾ ਆਪਣੇ ਆਪ ਪਿਆਰੇ ਹਰਿ ਨਾਲ ਮੇਲ ਨਹੀਂ ਕਰਾਉਂਦੇ। ਦੀਨ ਦਇਆਲ ਅਕਾਲ ਦੇ ਸਿਮਰਨ ਤੋਂ ਬਿਨਾ ਮੌਤ ਇਹ ਸਾਰੀਆਂ ਪ੍ਰਾਪਤੀਆਂ ਆਪਣੀ ਹੱਦ ਤੱਕ ਲਿਆਉਂਦੀ ਹੈ।',
   'The first row piles up countless baths, large gifts and great vows. The second adds wandering through countries in an ascetic’s dress and keeping hair in that display. The repeated scale of effort does not establish that the beloved has been met.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਅਨੇਕ ਇਸ਼ਨਾਨ, ਵੱਡੇ ਦਾਨ ਅਤੇ ਮਹਾਂ ਵਰਤ ਜੋੜਦੀ ਹੈ। ਦੂਜੀ ਦੇਸਾਂ ਵਿੱਚ ਤਪਸੀ ਦਾ ਭੇਖ ਧਾਰ ਕੇ ਫਿਰਨਾ ਅਤੇ ਉਸ ਦਿਖਾਵੇ ਵਿੱਚ ਕੇਸ ਰੱਖਣਾ ਜੋੜਦੀ ਹੈ। ਯਤਨ ਦੀ ਮੁੜਦੀ ਵੱਡੀ ਗਿਣਤੀ ਇਹ ਸਾਬਤ ਨਹੀਂ ਕਰਦੀ ਕਿ ਪਿਆਰਾ ਮਿਲਿਆ ਹੈ।',
   'The third row adds many postures, the eight limbs of yoga, nyas and blackened faces. Both commentaries explain nyas through touching bodily parts while reciting formulas. The final row names what has been missing: bhajan of the compassionate Akaal, without which the destination remains death’s abode.',
   'ਤੀਜੀ ਪੰਕਤੀ ਬਹੁਤ ਆਸਨ, ਜੋਗ ਦੇ ਅੱਠ ਅੰਗ, ਨਿਆਸ ਅਤੇ ਕਾਲੇ ਕੀਤੇ ਮੁਖ ਜੋੜਦੀ ਹੈ। ਦੋਵੇਂ ਟੀਕੇ ਨਿਆਸ ਨੂੰ ਪਦ ਉਚਾਰਦਿਆਂ ਸਰੀਰ ਦੇ ਅੰਗ ਛੋਹਣ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ। ਅੰਤਲੀ ਉਹ ਘਾਟ ਦੱਸਦੀ ਹੈ: ਦੀਨ ਦਇਆਲ ਅਕਾਲ ਦਾ ਭਜਨ, ਜਿਸ ਤੋਂ ਬਿਨਾ ਮੰਜ਼ਿਲ ਮੌਤ ਦਾ ਘਰ ਰਹਿੰਦੀ ਹੈ।',
   'The ਕੇਸ ਧਰੇ phrase needs its own source distinction. Sardara Singh explains grown matted locks in ascetic practice. Harbans Singh explicitly rejects a disparagement of natural hair and develops the image through artificial or attached ascetic hair and display. The pinned wording is preserved without replacing it by either expansion. The stanza challenges techniques treated as sufficient in themselves; it does not turn Sikh kesh or every charitable act into the object of condemnation.',
   'ਕੇਸ ਧਰੇ ਲਈ ਆਪਣਾ ਸਰੋਤੀ ਭੇਦ ਚਾਹੀਦਾ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਤਪਸੀ ਰੀਤ ਵਿੱਚ ਵਧਾਈਆਂ ਜਟਾਵਾਂ ਕਰਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਕੁਦਰਤੀ ਕੇਸਾਂ ਦੀ ਨਿਰਾਦਰੀ ਸਪਸ਼ਟ ਨਕਾਰ ਕੇ ਬਣਾਉਟੀ ਜਾਂ ਬਾਹਰੋਂ ਲਾਏ ਤਪਸੀ ਕੇਸ ਅਤੇ ਦਿਖਾਵਾ ਖੋਲ੍ਹਦੇ ਹਨ। ਮੂਲ ਲਿਖਤ ਕਿਸੇ ਇੱਕ ਵਿਸਤਾਰ ਨਾਲ ਬਦਲੇ ਬਿਨਾ ਰੱਖੀ ਹੈ। ਛੰਦ ਆਪਣੇ ਆਪ ਪੂਰੀਆਂ ਮੰਨੀਆਂ ਜੁਗਤਾਂ ਨੂੰ ਚੁਣੌਤੀ ਦਿੰਦਾ ਹੈ; ਸਿੱਖ ਕੇਸ ਜਾਂ ਹਰ ਦਾਨੀ ਕਰਮ ਨੂੰ ਨਿੰਦਾ ਦਾ ਵਿਸ਼ਾ ਨਹੀਂ ਬਣਾਉਂਦਾ।')

ch(253,'The giver beyond death’s power','ਕਾਲ ਦੇ ਬਲ ਤੋਂ ਪਰੇ ਦਾਤਾ',
   'The new Kabit sequence praises the wielder of power, the giver of honour and understanding, and the cutter of death’s snare. Even death and the greatest destructive power do not stand above this One.',
   'ਨਵੀਂ ਕਬਿਤ ਲੜੀ ਬਲ ਚਲਾਉਣ ਵਾਲੇ, ਮਾਣ ਅਤੇ ਸਮਝ ਦੇ ਦਾਤੇ ਅਤੇ ਜਮ-ਜਾਲ ਕੱਟਣ ਵਾਲੇ ਦੀ ਉਸਤਤ ਕਰਦੀ ਹੈ। ਕਾਲ ਅਤੇ ਮਹਾਂ ਸੰਹਾਰਕ ਬਲ ਵੀ ਇਸ ਇੱਕ ਤੋਂ ਉੱਪਰ ਨਹੀਂ।',
   'The first row joins wielded weapons, sovereignty over earth and the overcoming of other sovereigns, then names the affliction of great enemies. The next gives gifts, increases honour, grants understanding or awareness and cuts the snare of Jam.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਸ਼ਸਤ੍ਰ ਚਲਾਉਣਾ, ਧਰਤੀ ਦਾ ਛਤ੍ਰ ਧਾਰਨਾ ਅਤੇ ਹੋਰ ਛਤ੍ਰਧਾਰੀਆਂ ਨੂੰ ਪਾਰ ਕਰਨਾ ਜੋੜ ਕੇ ਵੱਡੇ ਵੈਰੀਆਂ ਨੂੰ ਸਾਲਣਾ ਕਹਿੰਦੀ ਹੈ। ਅਗਲੀ ਦਾਤ, ਮਾਣ ਵਧਾਉਣਾ, ਸੁਰਤ-ਸਮਝ ਬਖ਼ਸ਼ਣਾ ਅਤੇ ਜਮ ਦਾ ਜਾਲ ਕੱਟਣਾ ਦੱਸਦੀ ਹੈ।',
   'Victory in battle and removal of opposition are followed by the gift of great wisdom and honour beyond ordinary honour. The last row names the knower of knowledge and giver of understanding, then climaxes in kaal of kaal and of maha kaal: the ultimate limit of every limiting force.',
   'ਜੁੱਧ ਦੀ ਜਿੱਤ ਅਤੇ ਵਿਰੋਧ ਮਿਟਣ ਪਿੱਛੋਂ ਮਹਾਂ ਬੁੱਧਿ ਦੀ ਦਾਤ ਅਤੇ ਮਾਣ ਤੋਂ ਵੀ ਉੱਚਾ ਮਾਣ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਗਿਆਨ ਦਾ ਗਿਆਤਾ ਅਤੇ ਸਮਝ ਦਾ ਦਾਤਾ ਕਹਿ ਕੇ ਕਾਲ ਦੇ ਕਾਲ, ਮਹਾਂ ਕਾਲ ਦੇ ਵੀ ਕਾਲ ਤੱਕ ਜਾਂਦੀ ਹੈ: ਹਰ ਹੱਦ ਲਾਉਣ ਵਾਲੇ ਬਲ ਦੀ ਅੰਤਲੀ ਹੱਦ।',
   'Both commentaries gloss avasaan locally through awareness or understanding, so it is not automatically translated as an ending because of a familiar modern cognate. The pinned ਬੁਧਿਤਾ supports the wisdom theme; Harbans Singh’s running arth at the last gift phrase additionally uses purity, while Sardara Singh retains excellent understanding. These nuances are attributed. Death-of-death is a poetic supremacy claim, not a measurable chronology of competing beings.',
   'ਦੋਵੇਂ ਟੀਕੇ ਅਵਸਾਨ ਦਾ ਸਥਾਨਕ ਅਰਥ ਸੁਰਤ ਜਾਂ ਮਤਿ ਕਰਦੇ ਹਨ; ਜਾਣੇ ਆਧੁਨਿਕ ਮਿਲਦੇ ਪਦ ਕਾਰਨ ਇਸ ਨੂੰ ਆਪੇ ਅੰਤ ਨਹੀਂ ਕੀਤਾ। ਮੂਲ ਬੁਧਿਤਾ ਸਮਝ ਦਾ ਵਿਸ਼ਾ ਮਜ਼ਬੂਤ ਕਰਦਾ ਹੈ; ਅੰਤਲੇ ਦਾਤ-ਪਦ ਉੱਤੇ ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਅਰਥ ਵਿੱਚ ਪਵਿੱਤਰਤਾ ਵੀ ਹੈ, ਸਰਦਾਰਾ ਸਿੰਘ ਉੱਤਮ ਬੁੱਧਿਤਾਈ ਰੱਖਦੇ ਹਨ। ਇਹ ਛੋਟੇ ਫ਼ਰਕ ਨਾਂ-ਸਹਿਤ ਹਨ। ਕਾਲ ਦਾ ਕਾਲ ਕਾਵਿ ਵਿੱਚ ਸਰਬਲਤਾ ਹੈ, ਮੁਕਾਬਲੇ ਦੀਆਂ ਹਸਤੀਆਂ ਦਾ ਮਾਪਣਯੋਗ ਸਮੇਂ ਦਾ ਕ੍ਰਮ ਨਹੀਂ।')

ch(254,'Many peoples within one field of praise','ਇੱਕ ਉਸਤਤ ਵਿੱਚ ਅਨੇਕ ਲੋਕ',
   'The poem names eastern and western peoples, mountain regions, yogis, Arabs and many other communities within one field of remembrance. Their differing practices and places do not set a boundary around the One.',
   'ਕਾਵਿ ਪੂਰਬ-ਪੱਛਮ ਦੇ ਲੋਕਾਂ, ਪਹਾੜੀ ਇਲਾਕਿਆਂ, ਜੋਗੀਆਂ, ਅਰਬੀਆਂ ਅਤੇ ਹੋਰ ਅਨੇਕ ਭਾਈਚਾਰਿਆਂ ਨੂੰ ਇੱਕ ਸਿਮਰਨ ਦੇ ਖੇਤਰ ਵਿੱਚ ਲੈਂਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦੀਆਂ ਵੱਖ ਰੀਤਾਂ ਅਤੇ ਥਾਵਾਂ ਇੱਕ ਦੀ ਹੱਦ ਨਹੀਂ ਬਣਦੀਆਂ।',
   'The first row says that eastern peoples cannot find the end, while Hingula, Himalaya, Gor and Gardej participate in remembrance and praise. Yogis’ disciplines and breath practices then appear beside the Arabs’ calling upon the Divine Name.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਪੂਰਬੀਆਂ ਦੇ ਪਾਰ ਨਾ ਪਾਉਣ ਨੂੰ ਹਿੰਗੁਲਾ, ਹਿਮਾਲਾ, ਗੋਰ ਅਤੇ ਗਰਦੇਜ ਦੇ ਧਿਆਨ ਤੇ ਗੁਣ-ਗਾਨ ਨਾਲ ਰੱਖਦੀ ਹੈ। ਫਿਰ ਜੋਗੀਆਂ ਦੀ ਜੋਗ ਅਤੇ ਪਵਨ-ਸਾਧਨਾ ਅਰਬੀਆਂ ਦੇ ਨਾਮ ਅਰਾਧਨ ਨਾਲ ਆਉਂਦੀ ਹੈ।',
   'Fara and Firangis, Kandharis and Qureshis, and western peoples are named next. Marhatas, Maghelas and the groups named in the closing clause likewise recognize or contemplate the source of dharam. The repeated “Your Name” holds the varied catalogue together.',
   'ਅੱਗੇ ਫਰਾ ਅਤੇ ਫਿਰੰਗੀ, ਕੰਧਾਰੀ ਅਤੇ ਕੁਰੇਸੀ, ਫਿਰ ਪੱਛਮੀ ਲੋਕ ਗਿਣੇ ਹਨ। ਮਰਹਟੇ, ਮਘੇਲੇ ਅਤੇ ਅੰਤਲੇ ਉਪਵਾਕ ਦੇ ਸਮੂਹ ਵੀ ਧਰਮ ਦੇ ਧਾਮ ਨੂੰ ਪਛਾਣਦੇ ਜਾਂ ਧਿਆਉਂਦੇ ਹਨ। ਮੁੜਦਾ ਤੇਰਾ ਨਾਮ ਵੱਖਰੀ ਸੂਚੀ ਨੂੰ ਇਕੱਠਾ ਰੱਖਦਾ ਹੈ।',
   'Harbans Singh and Sardara Singh supply historical-geographical identifications for these names; their glosses are commentary evidence, not a newly verified modern map. Both explain the pinned ਦ੍ਰਿੜਵੈ through Dravid peoples and ਤਿਲੰਗੀ through the southern Tilang region. The praise is a poetic universalizing catalogue, not survey evidence that every individual in each named community shares one practice. No people is assigned a lesser human worth by the lesson.',
   'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਇਨ੍ਹਾਂ ਨਾਂਵਾਂ ਦੀਆਂ ਇਤਿਹਾਸਕ-ਭੂਗੋਲਕ ਪਛਾਣਾਂ ਦਿੰਦੇ ਹਨ; ਉਨ੍ਹਾਂ ਦੇ ਪਦਾਰਥ ਟੀਕੇ ਦਾ ਸਬੂਤ ਹਨ, ਨਵਾਂ ਜਾਂਚਿਆ ਅੱਜ ਦਾ ਨਕਸ਼ਾ ਨਹੀਂ। ਦੋਵੇਂ ਮੂਲ ਦ੍ਰਿੜਵੈ ਨੂੰ ਦ੍ਰਾਵਿੜ ਲੋਕਾਂ ਅਤੇ ਤਿਲੰਗੀ ਨੂੰ ਦੱਖਣੀ ਤਿਲੰਗ ਇਲਾਕੇ ਰਾਹੀਂ ਕਰਦੇ ਹਨ। ਉਸਤਤ ਕਾਵਿ ਦੀ ਸਰਬ-ਪਸਾਰੀ ਸੂਚੀ ਹੈ, ਹਰ ਨਾਂਵਾਲੇ ਭਾਈਚਾਰੇ ਦੇ ਹਰ ਵਿਅਕਤੀ ਦੀ ਇੱਕੋ ਰੀਤ ਦਾ ਸਰਵੇਖਣ ਨਹੀਂ। ਸਿੱਖਿਆ ਕਿਸੇ ਲੋਕ ਨੂੰ ਘੱਟ ਮਨੁੱਖੀ ਕਦਰ ਨਹੀਂ ਦਿੰਦੀ।')

ch(255,'From Bengal and Delhi to distant horizons','ਬੰਗਾਲ ਅਤੇ ਦਿੱਲੀ ਤੋਂ ਦੂਰਲੇ ਦਿਸਹੱਦਿਆਂ ਤੱਕ',
   'Bengalis, Europeans, Delhi’s people, Rohillas, Bundelas and other peoples are placed under the One’s command. Praise then travels through China and Tibet before celebrating the flourishing associated with contemplation.',
   'ਬੰਗਾਲੀ, ਫਿਰੰਗੀ, ਦਿੱਲੀ ਵਾਲੇ, ਰੁਹੇਲੇ, ਬੁੰਦੇਲੇ ਅਤੇ ਹੋਰ ਲੋਕ ਇੱਕ ਦੀ ਆਗਿਆ ਵਿੱਚ ਰੱਖੇ ਹਨ। ਉਸਤਤ ਚੀਨ ਅਤੇ ਤਿੱਬਤ ਰਾਹੀਂ ਅੱਗੇ ਜਾ ਕੇ ਧਿਆਨ ਨਾਲ ਜੁੜੀ ਪ੍ਰਫੁੱਲਤਾ ਵਰਣਦੀ ਹੈ।',
   'The first two rows move through Bengal, Firang, Delhi, Roh and Magh, then the Bangsi and Bundelas. The verse connects this geographical variety with obeying the Divine command and grinding away accumulated wrongdoing.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਬੰਗ, ਫਿਰੰਗ, ਦਿੱਲੀ, ਰੋਹ ਅਤੇ ਮਾਘ, ਫਿਰ ਬੰਗਸੀ ਅਤੇ ਬੁੰਦੇਲਿਆਂ ਰਾਹੀਂ ਜਾਂਦੀਆਂ ਹਨ। ਪਦ ਇਹ ਭੂਗੋਲਕ ਭਿੰਨਤਾ ਰੱਬੀ ਆਗਿਆ ਵਿੱਚ ਚੱਲਣ ਅਤੇ ਪਾਪ-ਪੁੰਜ ਮਲਣ ਨਾਲ ਜੋੜਦਾ ਹੈ।',
   'The next row names Gorkhas, China, Machin and Tibet, with bowing, singing and the removal of bodily distress. The ending speaks of full splendour and wealth, homes, fruit and flowers flourishing for those who contemplate. It is the poem’s image of abundant fruition.',
   'ਅਗਲੀ ਪੰਕਤੀ ਗੋਖੇ, ਚੀਨ, ਮਚੀਨ ਅਤੇ ਤਿੱਬਤ ਨੂੰ ਨਮਨ, ਗੁਣ-ਗਾਨ ਅਤੇ ਦੇਹ ਦੇ ਦੋਖ ਹਟਣ ਨਾਲ ਲੈਂਦੀ ਹੈ। ਅੰਤ ਧਿਆਉਣ ਵਾਲਿਆਂ ਲਈ ਪੂਰਨ ਪ੍ਰਤਾਪ ਅਤੇ ਧਨ, ਧਾਮ, ਫਲ, ਫੁੱਲ ਦੀ ਪ੍ਰਫੁੱਲਤਾ ਕਹਿੰਦਾ ਹੈ। ਇਹ ਕਾਵਿ ਵਿੱਚ ਭਰਪੂਰ ਫਲਣ ਦਾ ਬਿੰਬ ਹੈ।',
   'The exact place-name Machin has differing identifications: Harbans Singh gives Manchuria, while Sardara Singh gives a region of Burma adjoining China. Neither is silently promoted into a definitive modern location. The pinned spelling remains. The closing abundance is interpreted as devotional flourishing in the poem, not a promise that financial wealth proves devotion or that poverty proves its absence.',
   'ਮਚੀਨ ਦੀ ਥਾਂ-ਪਛਾਣ ਵੱਖ ਹੈ: ਹਰਬੰਸ ਸਿੰਘ ਮਾਨਚੂਰੀਆ ਦਿੰਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਚੀਨ ਨਾਲ ਲੱਗਦਾ ਬਰਮਾ ਦਾ ਇਲਾਕਾ। ਕਿਸੇ ਨੂੰ ਚੁੱਪਚਾਪ ਪੱਕੀ ਅੱਜ ਦੀ ਥਾਂ ਨਹੀਂ ਬਣਾਇਆ। ਮੂਲ ਲਿਖਤ ਰਹਿੰਦੀ ਹੈ। ਅੰਤਲੀ ਭਰਪੂਰਤਾ ਕਾਵਿ ਦੀ ਭਗਤੀ-ਪ੍ਰਫੁੱਲਤਾ ਵਜੋਂ ਖੋਲ੍ਹੀ ਹੈ, ਇਹ ਵਾਅਦਾ ਨਹੀਂ ਕਿ ਧਨਵਾਨੀ ਭਗਤੀ ਦਾ ਸਬੂਤ ਜਾਂ ਗ਼ਰੀਬੀ ਉਸ ਦੀ ਗੈਰਹਾਜ਼ਰੀ ਦਾ ਸਬੂਤ ਹੈ।')

ch(256,'The smallest cry heard first','ਸਭ ਤੋਂ ਨਿੱਕੀ ਪੁਕਾਰ ਪਹਿਲਾਂ ਸੁਣੀ',
   'The One is praised above devas and through their familiar roles, yet remains beyond a fixed disguise. Unbounded in power and learning, this presence is responsive to the saintly and hears even the ant’s small cry.',
   'ਇੱਕ ਦੇਵਤਿਆਂ ਤੋਂ ਉੱਪਰ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀਆਂ ਜਾਣੀਆਂ ਭੂਮਿਕਾਵਾਂ ਰਾਹੀਂ ਉਸਤਤ ਪਾਉਂਦਾ ਹੈ, ਪਰ ਬੱਝੇ ਭੇਖ ਤੋਂ ਪਰੇ ਰਹਿੰਦਾ ਹੈ। ਬਲ ਅਤੇ ਵਿਦਿਆ ਵਿੱਚ ਅਪਾਰ ਇਹ ਹਾਜ਼ਰੀ ਸਾਧ ਜਨਾਂ ਵੱਲ ਝੁਕਦੀ ਅਤੇ ਕੀੜੀ ਦੀ ਨਿੱਕੀ ਪੁਕਾਰ ਵੀ ਸੁਣਦੀ ਹੈ।',
   'The opening names the devas’ Divine, Indra in relation to daityas and Mahesh in relation to bearing the Ganga, then says abhes, without disguise. Colour, music and form are praised, while dependence on others is denied and responsiveness to saints is affirmed.',
   'ਸ਼ੁਰੂ ਦੇਵਤਿਆਂ ਦਾ ਦੇਵ, ਦੈਤਾਂ ਦੇ ਸੰਦਰਭ ਵਿੱਚ ਸੁਰੇਸ ਅਤੇ ਗੰਗਾ ਧਾਰਨ ਦੇ ਸੰਦਰਭ ਵਿੱਚ ਮਹੇਸ ਲੈ ਕੇ ਅਭੇਸ, ਭੇਖ-ਰਹਿਤ, ਆਖਦਾ ਹੈ। ਰੰਗ, ਰਾਗ ਅਤੇ ਰੂਪ ਦੀ ਉਸਤਤ ਹੈ; ਨਾਲ ਹੋਰ ਦੀ ਮੁਹਤਾਜੀ ਨਕਾਰ ਕੇ ਸਾਧਾਂ ਦੇ ਅਧੀਨ ਹੋਣਾ ਕਿਹਾ ਹੈ।',
   'The next row joins boundless radiance with the generous giving of all learning. The last uses a vivid scale comparison: the elephant’s cry arrives later, while the ant’s cry is already heard. Divine attention is not governed by visible size or loudness.',
   'ਅਗਲੀ ਪੰਕਤੀ ਅਪਾਰ ਤੇਜ ਨੂੰ ਸਾਰੀ ਵਿਦਿਆ ਦੀ ਉਦਾਰ ਦਾਤ ਨਾਲ ਜੋੜਦੀ ਹੈ। ਅੰਤਲੀ ਆਕਾਰ ਦੀ ਸਾਫ਼ ਉਪਮਾ ਦਿੰਦੀ ਹੈ: ਹਾਥੀ ਦੀ ਪੁਕਾਰ ਬਾਅਦ ਪਹੁੰਚਦੀ, ਕੀੜੀ ਦੀ ਪਹਿਲਾਂ ਸੁਣੀ ਜਾਂਦੀ ਹੈ। ਰੱਬੀ ਧਿਆਨ ਦਿੱਸਦੇ ਅਕਾਰ ਜਾਂ ਉੱਚੀ ਆਵਾਜ਼ ਦੇ ਵੱਸ ਨਹੀਂ।',
   'Both commentaries preserve the elephant–ant contrast and read saadh adheen as responsive to the saintly. Harbans Singh additionally reports another reading with ਹਾਥੀ in place of ਚੀਟੀ; this is a mediated variant report, not a third witness inspected here. The pinned ant remains. The passage’s contrast is ethical and devotional rather than a statement about acoustic speed: the smallest plea is not overlooked.',
   'ਦੋਵੇਂ ਟੀਕੇ ਹਾਥੀ–ਕੀੜੀ ਦਾ ਭੇਦ ਰੱਖਦੇ ਅਤੇ ਸਾਧ ਅਧੀਨ ਨੂੰ ਸਾਧ ਜਨਾਂ ਦੇ ਵੱਸ ਵਜੋਂ ਲੈਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਚੀਟੀ ਦੀ ਥਾਂ ਹਾਥੀ ਵਾਲੀ ਹੋਰ ਪੜ੍ਹਤ ਦੀ ਖ਼ਬਰ ਵੀ ਦਿੰਦੇ ਹਨ; ਇਹ ਵਿਚੋਲਾ ਪਾਠ-ਭੇਦ ਵੇਰਵਾ ਹੈ, ਇੱਥੇ ਵੇਖਿਆ ਤੀਜਾ ਗਵਾਹ ਨਹੀਂ। ਮੂਲ ਕੀੜੀ ਰਹਿੰਦੀ ਹੈ। ਪਾਠ ਦਾ ਭੇਦ ਨੈਤਿਕ ਅਤੇ ਭਗਤੀਕ ਹੈ, ਧੁਨੀ ਦੀ ਰਫ਼ਤਾਰ ਦਾ ਬਿਆਨ ਨਹੀਂ: ਸਭ ਤੋਂ ਨਿੱਕੀ ਪੁਕਾਰ ਅਣਸੁਣੀ ਨਹੀਂ।')

ch(257,'No exalted name reaches the final shore','ਕੋਈ ਵੱਡਾ ਨਾਂ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦਾ',
   'The poem multiplies famous divine, prophetic and learned figures, as well as celestial bodies and ascetics. All may contemplate, yet none can measure the complete One, who depends on no other support.',
   'ਕਾਵਿ ਪ੍ਰਸਿੱਧ ਦੇਵ, ਪੈਗੰਬਰੀ ਅਤੇ ਵਿਦਵਾਨ ਹਸਤੀਆਂ, ਅਕਾਸ਼ੀ ਪਿੰਡਾਂ ਅਤੇ ਤਪਸੀਆਂ ਨੂੰ ਅਨੇਕ ਕਰਦਾ ਹੈ। ਸਭ ਵਿਚਾਰ ਸਕਦੇ ਹਨ, ਪਰ ਕੋਈ ਪੂਰਨ ਇੱਕ ਦਾ ਮਾਪ ਨਹੀਂ ਪਾਉਂਦਾ, ਜੋ ਹੋਰ ਆਸਰੇ ਦਾ ਮੁਹਤਾਜ ਨਹੀਂ।',
   'The first two rows name Indras at the door, four-faced Brahmas, Krishnas and Rams, then moons, suns, shaved ascetics and Udasis undergoing yogic heat or austerity. Their diversity and multiplicity magnify the question of a limit.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਦਰ ਦੇ ਇੰਦਰ, ਚਾਰ-ਮੁਖ ਬ੍ਰਹਮੇ, ਕ੍ਰਿਸ਼ਨ ਅਤੇ ਰਾਮ, ਫਿਰ ਚੰਦ, ਸੂਰਜ, ਮੁੰਡੀਏ ਅਤੇ ਜੋਗ-ਤਾਪ ਵਿੱਚ ਉਦਾਸੀ ਗਿਣਦੀਆਂ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਭਿੰਨਤਾ ਅਤੇ ਬਹੁਤਾਤ ਹੱਦ ਦੇ ਸਵਾਲ ਨੂੰ ਵੱਡਾ ਕਰਦੀ ਹੈ।',
   'The third row adds Mahadin, Vyas-like experts, Kuber and yakshas. Both commentators identify Mahadin with Muhammad in their local glosses. The ending does not single out one tradition for failure: all reflect without reaching the complete One’s far shore, hence apar and niradhar.',
   'ਤੀਜੀ ਪੰਕਤੀ ਮਹਾਦੀਨ, ਬਿਆਸ ਵਰਗੇ ਪ੍ਰਬੀਨ, ਕੁਮੇਰ ਅਤੇ ਜੱਛ ਜੋੜਦੀ ਹੈ। ਦੋਵੇਂ ਟੀਕਾਕਾਰ ਮਹਾਦੀਨ ਦੀ ਸਥਾਨਕ ਪਛਾਣ ਮੁਹੰਮਦ ਨਾਲ ਕਰਦੇ ਹਨ। ਅੰਤ ਕਿਸੇ ਇੱਕ ਪਰੰਪਰਾ ਨੂੰ ਹੀ ਅਸਫਲ ਨਹੀਂ ਕਰਦਾ: ਸਭ ਵਿਚਾਰਦੇ ਪਰ ਪੂਰਨ ਦਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦੇ, ਇਸੇ ਲਈ ਅਪਾਰ ਅਤੇ ਨਿਰਾਧਾਰ।',
   'The recurring kete is poetic multiplication, not a factual census or a lesson assigning contempt to the communities associated with these names. Harbans Singh reads the four-faced Brahma image directly; Sardara Singh’s arth also connects the fourfold description with uttering the four Vedas. Both leave the decisive contrast intact: many acknowledged authorities, one reality beyond their full grasp, requiring no external support.',
   'ਮੁੜਦਾ ਕੇਤੇ ਕਾਵਿ ਦੀ ਅਨੇਕਤਾ ਹੈ, ਤੱਥੀ ਗਿਣਤੀ ਜਾਂ ਇਨ੍ਹਾਂ ਨਾਂਵਾਂ ਨਾਲ ਜੁੜੇ ਭਾਈਚਾਰਿਆਂ ਨੂੰ ਹੀਣਾ ਕਰਦੀ ਸਿੱਖਿਆ ਨਹੀਂ। ਹਰਬੰਸ ਸਿੰਘ ਚਾਰ-ਮੁਖ ਬ੍ਰਹਮੇ ਦਾ ਬਿੰਬ ਸਿੱਧਾ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ ਅਰਥ ਚੌਗੁਣੇ ਵਰਣਨ ਨੂੰ ਚਾਰ ਵੇਦ ਉਚਾਰਨ ਨਾਲ ਵੀ ਜੋੜਦਾ ਹੈ। ਦੋਵੇਂ ਮੁੱਖ ਭੇਦ ਰੱਖਦੇ ਹਨ: ਬਹੁਤ ਮੰਨੇ ਗਿਆਤਾ, ਪਰ ਉਨ੍ਹਾਂ ਦੀ ਪੂਰੀ ਪਕੜ ਤੋਂ ਪਰੇ ਅਤੇ ਬਾਹਰਲੇ ਸਹਾਰੇ ਤੋਂ ਰਹਿਤ ਇੱਕ ਹਕੀਕਤ।')

ch(258,'An unbounded presence approached through questions','ਸਵਾਲਾਂ ਰਾਹੀਂ ਸੰਬੋਧੀ ਅਪਾਰ ਹਾਜ਼ਰੀ',
   'The complete manifestation of the One has no enclosing shore or external support. Its splendour can be approached through comparison, yet no device, lineage or formula supplies an exhaustive identity.',
   'ਇੱਕ ਦੇ ਪੂਰਨ ਪ੍ਰਗਟਾਵੇ ਦੀ ਘੇਰਨ ਵਾਲੀ ਕਿਨਾਰੀ ਜਾਂ ਬਾਹਰਲਾ ਆਸਰਾ ਨਹੀਂ। ਉਸ ਦੀ ਪ੍ਰਭਾ ਉਪਮਾ ਰਾਹੀਂ ਸੋਚੀ ਜਾਂਦੀ ਹੈ, ਪਰ ਕੋਈ ਜੰਤਰ, ਵੰਸ਼ ਜਾਂ ਮੰਤਰ ਪੂਰੀ ਪਛਾਣ ਨਹੀਂ ਬਣਦਾ।',
   'Puran avtar stands beside niradhar and no near or far shore; the stanza does not present an ordinary bounded biography. Nonduality, imperishability and complete light follow, together with a treasury of beauty and the difficult anasi epithet.',
   'ਪੂਰਨ ਅਵਤਾਰ ਨਾਲ ਨਿਰਾਧਾਰ ਅਤੇ ਪਾਰਾਵਾਰ ਨਾ ਹੋਣਾ ਹੈ; ਛੰਦ ਆਮ ਬੱਝੀ ਜੀਵਨੀ ਨਹੀਂ ਦਿੰਦਾ। ਫਿਰ ਅਦ੍ਵੈਤਤਾ, ਅਵਿਨਾਸ਼ਤਾ, ਪੂਰਨ ਪ੍ਰਕਾਸ਼, ਰੂਪ ਦਾ ਭੰਡਾਰ ਅਤੇ ਔਖਾ ਅਨਾਸੀ ਪਦ ਹਨ।',
   'The next row rejects a fixed social origin through caste, father and mother, then asks that splendour be considered through its own radiance. The final row offers questions of tantra, royal mechanism and an enchanting mantra, ending with nijantar. These are searching comparisons rather than instructions for controlling the Divine.',
   'ਅਗਲੀ ਪੰਕਤੀ ਜਾਤ, ਪਿਤਾ ਅਤੇ ਮਾਤਾ ਰਾਹੀਂ ਬੱਝਾ ਸਮਾਜਕ ਮੁੱਢ ਨਕਾਰਦੀ, ਫਿਰ ਪ੍ਰਭਾ ਦੀ ਛਟਾ ਰਾਹੀਂ ਅਨੁਮਾਨ ਕਰਨ ਲਈ ਕਹਿੰਦੀ ਹੈ। ਅੰਤਲੀ ਤੰਤਰ, ਰਾਜਸੀ ਜੰਤਰ ਅਤੇ ਮੋਹਨੀ ਮੰਤਰ ਦੇ ਸਵਾਲ ਦੇ ਕੇ ਨਿਜੰਤ੍ਰ ਉੱਤੇ ਮੁੱਕਦੀ ਹੈ। ਇਹ ਖੋਜੀ ਉਪਮਾਵਾਂ ਹਨ, ਪ੍ਰਭੂ ਨੂੰ ਕਾਬੂ ਕਰਨ ਦੀਆਂ ਹਦਾਇਤਾਂ ਨਹੀਂ।',
   'The pinned third row has ਜੰਤ੍ਰ; both commentaries’ prints use ਜੰਤੁ and explain living embodiment. That exact difference remains unresolved in the original. Harbans Singh glosses anasi through absence of desire and ends nijantar through impelling power; Sardara Singh reads immortality and independence from machinery or royal rules. The alternatives are kept distinct. They cannot be merged into a fabricated single literal meaning merely because each supports transcendence.',
   'ਮੂਲ ਤੀਜੀ ਪੰਕਤੀ ਜੰਤ੍ਰ ਹੈ; ਦੋਵੇਂ ਟੀਕਿਆਂ ਦੀ ਛਪਾਈ ਜੰਤੁ ਲੈ ਕੇ ਜੀਵ ਜਾਂ ਦੇਹ ਕਰਦੀ ਹੈ। ਇਹ ਸਹੀ ਫ਼ਰਕ ਮੂਲ ਵਿੱਚ ਅਣਸੋਧਿਆ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਅਨਾਸੀ ਨੂੰ ਇੱਛਾ-ਰਹਿਤਤਾ ਅਤੇ ਅੰਤਲੇ ਨਿਜੰਤ੍ਰ ਨੂੰ ਪ੍ਰੇਰਕ ਸ਼ਕਤੀ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਅਮਰਤਾ ਅਤੇ ਜੰਤਰਾਂ ਜਾਂ ਰਾਜਸੀ ਨਿਯਮਾਂ ਤੋਂ ਸੁਤੰਤਰਤਾ ਲੈਂਦੇ ਹਨ। ਵਿਕਲਪ ਵੱਖ ਹਨ। ਹਰ ਇੱਕ ਅਤੀਤਤਾ ਦੱਸਦਾ ਹੈ, ਇਸੇ ਕਾਰਨ ਉਨ੍ਹਾਂ ਨੂੰ ਘੜੇ ਇੱਕੋ ਸ਼ਾਬਦਿਕ ਅਰਥ ਵਿੱਚ ਨਹੀਂ ਮਿਲਾਇਆ।')

ch(259,'Tree, reservoir, treasury and mountain','ਬਿਰਖ, ਸਰੋਵਰ, ਖ਼ਜ਼ਾਨਾ ਅਤੇ ਪਹਾੜ',
   'The stanza searches for adequate images of the One: a tree of radiance, a reservoir, a home of purity and a mountain of virtues. The questions culminate in giving to the lowly, protecting the saintly and overcoming harmful thought.',
   'ਛੰਦ ਇੱਕ ਲਈ ਯੋਗ ਬਿੰਬ ਲੱਭਦਾ ਹੈ: ਤੇਜ ਦਾ ਬਿਰਖ, ਸਰੋਵਰ, ਸੁੱਧਤਾ ਦਾ ਘਰ ਅਤੇ ਗੁਣਾਂ ਦਾ ਪਹਾੜ। ਸਵਾਲ ਅੰਤ ਵਿੱਚ ਦੀਨਾਂ ਦੀ ਦਾਤ, ਸਾਧਾਂ ਦੀ ਰੱਖਿਆ ਅਤੇ ਕੁਮਤਿ ਦੀ ਹਾਰ ਤੱਕ ਜਾਂਦੇ ਹਨ।',
   'The first two rows ask whether the praised presence is a tree of light, a royal reservoir, purity’s home or the essence of accomplishment. Desire’s treasury, disciplined practice’s splendour, a disposition of detachment and generous understanding follow.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਪੁੱਛਦੀਆਂ ਹਨ ਕਿ ਸੰਬੋਧਿਤ ਤੇਜ ਦਾ ਬਿਰਖ, ਰਾਜਸੀ ਸਰੋਵਰ, ਸੁੱਧਤਾ ਦਾ ਘਰ ਜਾਂ ਸਿੱਧਤਾ ਦਾ ਸਾਰ ਹੈ। ਫਿਰ ਕਾਮਨਾ ਦੀ ਖਾਣ, ਸਾਧਨਾ ਦੀ ਸ਼ਾਨ, ਬਿਰਕਤਤਾ ਦਾ ਸੁਭਾਵ ਅਤੇ ਬੁੱਧਿ ਦੀ ਉਦਾਰਤਾ ਹਨ।',
   'Beauty, kingship over kings and the form of form are placed beside the striking down of kumat, harmful understanding. The last row gives the poor, defeats enemies, protects the saintly and gathers virtues as a mountain. The images become concrete acts of care and correction.',
   'ਸੁੰਦਰਤਾ, ਰਾਜਿਆਂ ਦਾ ਰਾਜਾ ਅਤੇ ਰੂਪ ਦਾ ਵੀ ਰੂਪ ਕੁਮਤਿ ਦੇ ਪ੍ਰਹਾਰ ਨਾਲ ਰੱਖੇ ਹਨ। ਅੰਤਲੀ ਪੰਕਤੀ ਦੀਨਾਂ ਨੂੰ ਦਾਤ, ਵੈਰੀਆਂ ਦੀ ਹਾਰ, ਸਾਧਾਂ ਦੀ ਰੱਖਿਆ ਅਤੇ ਗੁਣਾਂ ਦਾ ਪਹਾੜ ਜੋੜਦੀ ਹੈ। ਬਿੰਬ ਸੰਭਾਲ ਅਤੇ ਸੁਧਾਰ ਦੇ ਠੋਸ ਕਰਮ ਬਣਦੇ ਹਨ।',
   'Harbans Singh takes sidhata through liberation; Sardara Singh gives accomplishment or success. The main teaching retains the broader accomplishment sense while reporting the liberation reading. The repeated ki makes the sequence exploratory, not a list of mutually exclusive Divine forms. A tree, a home and a mountain are not competing literal bodies; each comparison approaches one aspect before the closing acts of generosity and protection.',
   'ਹਰਬੰਸ ਸਿੰਘ ਸਿਧਤਾ ਨੂੰ ਮੁਕਤੀ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਸਫਲਤਾ ਦਿੰਦੇ ਹਨ। ਮੁੱਖ ਸਿੱਖਿਆ ਵਿਸ਼ਾਲ ਪ੍ਰਾਪਤੀ ਵਾਲਾ ਅਰਥ ਰੱਖ ਕੇ ਮੁਕਤੀ ਦੀ ਪੜ੍ਹਤ ਵੀ ਦੱਸਦੀ ਹੈ। ਮੁੜਦਾ ਕਿ ਲੜੀ ਨੂੰ ਖੋਜੀ ਬਣਾਉਂਦਾ ਹੈ, ਇੱਕ-ਦੂਜੇ ਨੂੰ ਰੱਦ ਕਰਦੇ ਰੱਬੀ ਰੂਪਾਂ ਦੀ ਸੂਚੀ ਨਹੀਂ। ਬਿਰਖ, ਘਰ ਅਤੇ ਪਹਾੜ ਮੁਕਾਬਲੇ ਦੇ ਸ਼ਾਬਦਿਕ ਸਰੀਰ ਨਹੀਂ; ਹਰ ਉਪਮਾ ਅੰਤ ਦੇ ਦਾਨ ਅਤੇ ਰੱਖਿਆ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਪੱਖ ਨੇੜੇ ਲਿਆਉਂਦੀ ਹੈ।')

ch(260,'Power, nurture and the limits of devices','ਬਲ, ਪਾਲਣਾ ਅਤੇ ਜੁਗਤਾਂ ਦੀ ਹੱਦ',
   'The questions praise accomplishment, understanding, the ending of anger and the giving of excellence. The One overcomes death and hostile force, nourishes friends and shines beyond every proposed device or formula.',
   'ਸਵਾਲ ਸਿੱਧੀ, ਬੁੱਧਿ, ਕ੍ਰੋਧ ਦੇ ਅੰਤ ਅਤੇ ਖ਼ੂਬੀ ਦੀ ਦਾਤ ਦੀ ਉਸਤਤ ਕਰਦੇ ਹਨ। ਇੱਕ ਕਾਲ ਅਤੇ ਵੈਰੀ ਬਲ ਪਾਰ ਕਰਦਾ, ਮਿੱਤਰ ਪਾਲਦਾ ਅਤੇ ਹਰ ਸੁਝਾਏ ਜੰਤਰ ਜਾਂ ਮੰਤਰ ਤੋਂ ਪਰੇ ਪ੍ਰਕਾਸ਼ ਕਰਦਾ ਹੈ।',
   'The first row asks about liberation or accomplishment, wisdom’s wealth, the undoing of anger and imperishable being. Kaar-kuninda and khubi-dahinda in the next row combine doing the work with giving excellence; enemies are overcome and splendour made manifest.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਮੁਕਤੀ ਜਾਂ ਸਿੱਧੀ, ਬੁੱਧਿ ਦੀ ਸੰਪਦਾ, ਕ੍ਰੋਧ ਦੇ ਨਾਸ ਅਤੇ ਅਵਿਨਾਸ਼ੀ ਹੋਣ ਬਾਰੇ ਪੁੱਛਦੀ ਹੈ। ਅਗਲੀ ਕਾਮ ਕੋ ਕੁਨਿੰਦਾ ਅਤੇ ਖੂਬੀ ਕੋ ਦਹਿੰਦਾ ਕਰਮ ਕਰਨ ਨੂੰ ਖ਼ੂਬੀ ਦੇਣ ਨਾਲ ਜੋੜਦੀ ਹੈ; ਵੈਰੀ ਹਾਰਦੇ ਅਤੇ ਤੇਜ ਪ੍ਰਗਟ ਹੁੰਦਾ ਹੈ।',
   'The third row names death’s death, the affliction of enemies and the nurture of friends, then a dwelling of bridhata in the pinned wording. The final questions return to yoga’s device, radiance’s tantra, an enchanting mantra and complete illumination.',
   'ਤੀਜੀ ਪੰਕਤੀ ਕਾਲ ਦੇ ਕਾਲ, ਵੈਰੀ ਸਾਲਣ ਅਤੇ ਮਿੱਤਰ ਪਾਲਣ ਦਾ ਨਾਂ ਲੈ ਕੇ ਮੂਲ ਲਿਖਤ ਵਿੱਚ ਬ੍ਰਿਧਤਾ ਦੇ ਵਾਸ ਵੱਲ ਜਾਂਦੀ ਹੈ। ਅੰਤਲੇ ਸਵਾਲ ਫਿਰ ਜੋਗ ਦੇ ਜੰਤਰ, ਤੇਜ ਦੇ ਤੰਤਰ, ਮੋਹਨੀ ਮੰਤਰ ਅਤੇ ਪੂਰਨ ਪ੍ਰਕਾਸ਼ ਵੱਲ ਮੁੜਦੇ ਹਨ।',
   'The local ਅਭੂਤ is explained by both commentaries as removing anger, not by importing an elements-based gloss from elsewhere. The pinned ਬ੍ਰਿਧਤਾ differs from the witnesses’ ਬਿਧਤਾ, which they explain through greatness; growth or increase for the retained form remains provisional. Sardara’s printed verse block also omits part of the friend-nurture/greatness line, although his padarth and arth discuss it. The complete pinned row is preserved and explained rather than shortened to match the scan.',
   'ਸਥਾਨਕ ਅਭੂਤ ਦੋਵੇਂ ਟੀਕਿਆਂ ਵਿੱਚ ਕ੍ਰੋਧ ਹਟਾਉਣਾ ਹੈ; ਹੋਰ ਥਾਂ ਦਾ ਤੱਤਾਂ ਵਾਲਾ ਅਰਥ ਨਹੀਂ ਲਿਆਂਦਾ। ਮੂਲ ਬ੍ਰਿਧਤਾ ਗਵਾਹਾਂ ਦੇ ਬਿਧਤਾ ਤੋਂ ਵੱਖ ਹੈ, ਜਿਸ ਨੂੰ ਉਹ ਵਡਿਆਈ ਕਰਦੇ ਹਨ; ਰੱਖੇ ਰੂਪ ਲਈ ਵਾਧੇ ਦਾ ਅਰਥ ਆਰਜ਼ੀ ਹੈ। ਸਰਦਾਰਾ ਦੇ ਛਪੇ ਪਦ-ਭਾਗ ਵਿੱਚ ਮਿੱਤਰ-ਪਾਲਣਾ/ਵਡਿਆਈ ਵਾਲੀ ਪੰਕਤੀ ਦਾ ਹਿੱਸਾ ਵੀ ਗੈਰਹਾਜ਼ਰ ਹੈ, ਭਾਵੇਂ ਪਦਾਰਥ ਅਤੇ ਅਰਥ ਉਸ ਨੂੰ ਖੋਲ੍ਹਦੇ ਹਨ। ਪੂਰੀ ਮੂਲ ਪੰਕਤੀ ਰੱਖ ਕੇ ਸਮਝਾਈ ਹੈ, ਸਕੈਨ ਨਾਲ ਮਿਲਾਉਣ ਲਈ ਛੋਟੀ ਨਹੀਂ ਕੀਤੀ।')

ch(261,'Beauty, wisdom and freedom from gendered limits','ਸੁੰਦਰਤਾ, ਬੁੱਧਿ ਅਤੇ ਲਿੰਗੀ ਹੱਦ ਤੋਂ ਰਹਿਤਤਾ',
   'The One is approached as the home of beauty, wisdom and accomplishment, the protector of life and giver of faithful integrity. Beyond devas and daityas alike, this radiance is not confined to being woman or man.',
   'ਇੱਕ ਰੂਪ, ਬੁੱਧਿ ਅਤੇ ਸਿੱਧਤਾ ਦੇ ਘਰ, ਜਾਨ ਦੇ ਰੱਖਿਅਕ ਅਤੇ ਇਮਾਨ ਦੇ ਦਾਤੇ ਵਜੋਂ ਸੰਬੋਧਿਆ ਹੈ। ਦੇਵਤਿਆਂ ਅਤੇ ਦੈਤਾਂ ਦੋਵਾਂ ਤੋਂ ਪਰੇ ਇਹ ਤੇਜ ਇਸਤ੍ਰੀ ਜਾਂ ਪੁਰਖ ਹੋਣ ਵਿੱਚ ਨਹੀਂ ਬੱਝਦਾ।',
   'The first pair of rows tests dwelling, illumination, accomplishment and purity as ways of speaking. Devan ko dev and adevan ko dev include devas and daityas under the same supremacy, while niranjan and abhev deny stain and a fully penetrable mystery.',
   'ਪਹਿਲੀਆਂ ਦੋ ਪੰਕਤੀਆਂ ਨਿਵਾਸ, ਪ੍ਰਕਾਸ਼, ਸਿੱਧਤਾ ਅਤੇ ਸੁੱਧਤਾ ਨੂੰ ਬੋਲਣ ਦੇ ਢੰਗਾਂ ਵਜੋਂ ਵਰਤਦੀਆਂ ਹਨ। ਦੇਵਨ ਕੋ ਦੇਵ ਅਤੇ ਅਦੇਵਨ ਕੋ ਦੇਵ ਦੇਵਤਿਆਂ ਤੇ ਦੈਤਾਂ ਨੂੰ ਇੱਕੋ ਸਰਬਲਤਾ ਹੇਠ ਲੈਂਦੇ ਹਨ; ਨਿਰੰਜਨ ਅਤੇ ਅਭੇਵ ਮੈਲ ਅਤੇ ਪੂਰਾ ਪਾਇਆ ਜਾ ਸਕਦਾ ਭੇਦ ਨਕਾਰਦੇ ਹਨ।',
   'The next row moves to saving life, giving iman, cutting death’s snare and responding to desire. The last describes overwhelming radiance, breaking the unbreakable and the adornment or establishment of kings, before questioning gendered identification.',
   'ਅਗਲੀ ਪੰਕਤੀ ਜਾਨ ਬਚਾਉਣ, ਇਮਾਨ ਦੇਣ, ਜਮ-ਜਾਲ ਕੱਟਣ ਅਤੇ ਕਾਮਨਾ ਨਾਲ ਸਬੰਧ ਵੱਲ ਜਾਂਦੀ ਹੈ। ਅੰਤਲੀ ਪ੍ਰਚੰਡ ਤੇਜ, ਅਖੰਡ ਨੂੰ ਖੰਡਣ ਅਤੇ ਰਾਜਿਆਂ ਨੂੰ ਸ਼ੋਭਾ ਜਾਂ ਸਥਾਪਨਾ ਦੇਣ ਤੋਂ ਲਿੰਗੀ ਪਛਾਣ ਦੇ ਸਵਾਲ ਵੱਲ ਮੁੜਦੀ ਹੈ।',
   'Both commentaries read the final wording as neither woman nor man, despite its compressed question-form. Their other local choices differ: Harbans Singh treats the desire clause through leaving desire, while Sardara Singh gives fulfilling desires; Harbans gives kings splendour, Sardara establishment. These remain distinct readings. The gender denial limits a description of the Divine, not the dignity of women or men or the reality of human bodies.',
   'ਦੋਵੇਂ ਟੀਕੇ ਸੰਖੇਪ ਪ੍ਰਸ਼ਨੀ ਰੂਪ ਦੇ ਬਾਵਜੂਦ ਅੰਤ ਨੂੰ ਨਾ ਇਸਤ੍ਰੀ ਨਾ ਪੁਰਖ ਪੜ੍ਹਦੇ ਹਨ। ਹੋਰ ਸਥਾਨਕ ਚੋਣਾਂ ਵੱਖ ਹਨ: ਹਰਬੰਸ ਸਿੰਘ ਕਾਮਨਾ ਦਾ ਉਪਵਾਕ ਕਾਮਨਾ ਛੱਡਣ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ, ਸਰਦਾਰਾ ਸਿੰਘ ਪੂਰੀ ਕਰਨ ਰਾਹੀਂ; ਹਰਬੰਸ ਰਾਜਿਆਂ ਨੂੰ ਸ਼ੋਭਾ, ਸਰਦਾਰਾ ਸਥਾਪਨਾ ਦਿੰਦੇ ਹਨ। ਇਹ ਵੱਖ ਪੜ੍ਹਤਾਂ ਹਨ। ਲਿੰਗ ਦਾ ਨਕਾਰ ਪ੍ਰਭੂ ਦੇ ਵਰਣਨ ਦੀ ਹੱਦ ਦੱਸਦਾ ਹੈ, ਇਸਤ੍ਰੀਆਂ ਜਾਂ ਪੁਰਖਾਂ ਦੀ ਮਰਿਆਦਾ ਜਾਂ ਮਨੁੱਖੀ ਦੇਹਾਂ ਦੀ ਹੋਂਦ ਨਹੀਂ ਨਕਾਰਦਾ।')

ch(262,'The world’s sustainer beyond every horizon','ਹਰ ਦਿਸਹੱਦੇ ਤੋਂ ਪਰੇ ਜਗਤ ਦਾ ਭਰਤਾ',
   'The One sustains the world, removes distress and brings light and well-being. Peoples of mountains, distant lands and the east praise this presence, yet no region or community reaches its final shore.',
   'ਇੱਕ ਜਗਤ ਪਾਲਦਾ, ਅਪਦਾ ਹਟਾਉਂਦਾ ਅਤੇ ਸੁਖ ਤੇ ਪ੍ਰਕਾਸ਼ ਕਰਦਾ ਹੈ। ਪਹਾੜਾਂ, ਦੂਰ ਦੇਸਾਂ ਅਤੇ ਪੂਰਬ ਦੇ ਲੋਕ ਇਸ ਹਾਜ਼ਰੀ ਨੂੰ ਗਾਉਂਦੇ ਹਨ, ਪਰ ਕੋਈ ਇਲਾਕਾ ਜਾਂ ਭਾਈਚਾਰਾ ਉਸ ਦਾ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦਾ।',
   'The opening pairs the sustenance of the world with the taking away of calamity, then the making of happiness with the shining of splendour. The next row turns to the inability to reach even the shore beyond shores and calls the One the dwelling of good reflection.',
   'ਸ਼ੁਰੂ ਜਗਤ ਦੀ ਭਰਨਾ ਨੂੰ ਅਪਦਾ ਹਰਨ ਨਾਲ, ਫਿਰ ਸੁਖ ਕਰਨ ਨੂੰ ਤੇਜ-ਪ੍ਰਕਾਸ਼ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਅਗਲੀ ਪੰਕਤੀ ਪਾਰਾਵਾਰ ਦੇ ਵੀ ਪਾਰ ਨਾ ਪਹੁੰਚ ਸਕਣ ਵੱਲ ਜਾਂਦੀ ਅਤੇ ਇੱਕ ਨੂੰ ਸੁਬਿਚਾਰ ਦਾ ਨਿਵਾਸ ਆਖਦੀ ਹੈ।',
   'Hingula, Himalaya, Habsi and Halbi join the geographical praise, while eastern seekers still do not find the end. The last row names the Divine of devas and even of Mahadev, then affirms freedom from Maya, from a fully known mystery, from duality and from destruction.',
   'ਹਿੰਗੁਲਾ, ਹਿਮਾਲਾ, ਹਬਸੀ ਅਤੇ ਹਲਬੀ ਭੂਗੋਲਕ ਉਸਤਤ ਵਿੱਚ ਆਉਂਦੇ ਹਨ, ਪਰ ਪੂਰਬੀ ਖੋਜੀ ਵੀ ਪਾਰ ਨਹੀਂ ਪਾਉਂਦੇ। ਅੰਤਲੀ ਦੇਵਤਿਆਂ ਅਤੇ ਮਹਾਦੇਵ ਦੇ ਵੀ ਦੇਵ ਨੂੰ ਮਾਇਆ, ਪੂਰਾ ਪਾਏ ਭੇਦ, ਦੁਇਤਾ ਅਤੇ ਨਾਸ ਤੋਂ ਰਹਿਤ ਕਹਿੰਦੀ ਹੈ।',
   'The clause ਆਸਾ ਤੇ ਅਨਾਸ has different actors in the commentaries. Harbans Singh reads the One as free from desire; Sardara Singh describes seekers relinquishing hope of finding the full limit. Neither is substituted for the other. Sardara’s geographical glosses for Habsi and Halbi are also treated as historical commentary identifications, not current demographic claims. The common point is expansive praise with acknowledged limits of comprehension.',
   'ਆਸਾ ਤੇ ਅਨਾਸ ਦੇ ਟੀਕਿਆਂ ਵਿੱਚ ਕਰਤਾ ਵੱਖ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਇੱਕ ਨੂੰ ਇੱਛਾ ਤੋਂ ਰਹਿਤ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਖੋਜੀਆਂ ਨੂੰ ਪੂਰਾ ਪਾਰ ਪਾਉਣ ਦੀ ਆਸ ਛੱਡਦੇ ਦੱਸਦੇ ਹਨ। ਕੋਈ ਦੂਜੇ ਦੀ ਥਾਂ ਨਹੀਂ ਰੱਖਿਆ। ਹਬਸੀ ਅਤੇ ਹਲਬੀ ਲਈ ਸਰਦਾਰਾ ਦੇ ਭੂਗੋਲਕ ਪਦਾਰਥ ਵੀ ਇਤਿਹਾਸਕ ਟੀਕਾ-ਪਛਾਣਾਂ ਹਨ, ਅੱਜ ਦੀ ਆਬਾਦੀ ਦੇ ਦਾਅਵੇ ਨਹੀਂ। ਸਾਂਝੀ ਗੱਲ ਸਮਝ ਦੀ ਮੰਨੀ ਹੱਦ ਨਾਲ ਫੈਲਦੀ ਉਸਤਤ ਹੈ।')

ch(263,'Kingship and the tree-bark ascetic','ਰਾਜਪਣ ਅਤੇ ਬਿਰਖ-ਛਾਲ ਦਾ ਤਪਸੀ',
   'Unstained power is also responsive to servants. The poem brings kingship and the tree-bark ascetic into one address, ending with fulfilled aspiration, corrected understanding and the defeat of harmful conduct.',
   'ਨਿਰਲੇਪ ਸ਼ਕਤੀ ਸੇਵਕਾਂ ਵੱਲ ਝੁਕਦੀ ਵੀ ਹੈ। ਕਾਵਿ ਰਾਜਪਣ ਅਤੇ ਬਿਰਖ ਦੀ ਛਾਲ ਵਾਲੇ ਤਪਸੀ ਨੂੰ ਇੱਕ ਸੰਬੋਧਨ ਵਿੱਚ ਲਿਆ ਕੇ ਕਾਮਨਾ, ਮਤਿ ਦੇ ਸੁਧਾਰ ਅਤੇ ਕੁਚਾਲ ਦੀ ਹਾਰ ਉੱਤੇ ਮੁੱਕਦਾ ਹੈ।',
   'Anjan bihin and niranjan deny Maya’s stain, while sevak adhin and cutting Jam’s snare affirm a relation of rescue. The second row names supremacy over devas, the enjoyment or sovereignty of earth and mastery over maha bal, read by the commentators through great Maya.',
   'ਅੰਜਨ ਬਿਹੀਨ ਅਤੇ ਨਿਰੰਜਨ ਮਾਇਆ ਦੀ ਮੈਲ ਨਕਾਰਦੇ ਹਨ; ਸੇਵਕ ਅਧੀਨ ਅਤੇ ਜਮ-ਜਾਲ ਕੱਟਣਾ ਉੱਧਾਰ ਦਾ ਸਬੰਧ ਪੱਕਾ ਕਰਦੇ ਹਨ। ਦੂਜੀ ਪੰਕਤੀ ਦੇਵਤਿਆਂ ਤੋਂ ਉੱਪਰਤਾ, ਧਰਤੀ ਦਾ ਭੋਗ ਜਾਂ ਅਧਿਕਾਰ ਅਤੇ ਮਹਾ ਬਾਲ ਉੱਤੇ ਵੱਸ ਕਹਿੰਦੀ ਹੈ, ਜਿਸ ਨੂੰ ਟੀਕਾਕਾਰ ਮਹਾਂ ਮਾਇਆ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ।',
   'King of kings and maker of great arrangements stand beside the supreme yogic figure dressed in tree bark. The final row joins desire’s fulfilment, the removal of distorted understanding, companionship with accomplishment and death for crooked conduct. These are ethical functions, not only titles of power.',
   'ਰਾਜਿਆਂ ਦਾ ਰਾਜਾ ਅਤੇ ਵੱਡੇ ਸਾਜਾਂ ਦਾ ਸਾਜਣ ਵਾਲਾ ਬਿਰਖ ਦੀ ਛਾਲ ਪਹਿਨੇ ਮਹਾਂ ਜੋਗੀ ਨਾਲ ਹੈ। ਅੰਤਲੀ ਪੰਕਤੀ ਕਾਮਨਾ ਪੂਰੀ ਕਰਨਾ, ਉਲਟੀ ਮਤਿ ਹਟਾਉਣਾ, ਸਿੱਧਤਾ ਦਾ ਸਾਥ ਅਤੇ ਕੁਚਾਲ ਲਈ ਕਾਲ ਹੋਣਾ ਜੋੜਦੀ ਹੈ। ਇਹ ਨੈਤਿਕ ਕਾਰਜ ਹਨ, ਨਿਰੇ ਬਲ ਦੇ ਖ਼ਿਤਾਬ ਨਹੀਂ।',
   'Sardara Singh explicitly glosses the bad-understanding term as ਪੁੱਠੀ ਮੱਤ and reads its removal. Harbans Singh’s running sentence unexpectedly speaks of taking away the wise, despite his printed negative compound. The draft follows Sardara’s locally supported corrective reading while recording that difference. Likewise tree-bark dress is the poem’s ascetic image, not a requirement that the learner adopt a costume. The original ਕੁਬਿਧਿਤਾ is kept unchanged.',
   'ਸਰਦਾਰਾ ਸਿੰਘ ਮਾੜੀ ਸਮਝ ਵਾਲੇ ਪਦ ਨੂੰ ਸਪਸ਼ਟ ਪੁੱਠੀ ਮੱਤ ਕਰਕੇ ਉਸ ਦਾ ਹਰਨ ਲੈਂਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਚੱਲਦੇ ਵਾਕ ਵਿੱਚ ਛਪੇ ਨਕਾਰਾਤਮਕ ਜੋੜ ਦੇ ਬਾਵਜੂਦ ਅਚਾਨਕ ਬੁੱਧੀਮਾਨ ਨੂੰ ਹਰਨ ਦੀ ਬੋਲੀ ਹੈ। ਖਰੜਾ ਉਹ ਫ਼ਰਕ ਦਰਜ ਕਰਦਿਆਂ ਸਰਦਾਰਾ ਦੀ ਸਥਾਨਕ ਆਧਾਰ ਵਾਲੀ ਸੁਧਾਰਕ ਪੜ੍ਹਤ ਲੈਂਦਾ ਹੈ। ਬਿਰਖ-ਛਾਲ ਵੀ ਕਾਵਿ ਦਾ ਤਪਸੀ-ਬਿੰਬ ਹੈ, ਸਿੱਖਣ ਵਾਲੇ ਲਈ ਪੁਸ਼ਾਕ ਧਾਰਨ ਦੀ ਸ਼ਰਤ ਨਹੀਂ। ਮੂਲ ਕੁਬਿਧਿਤਾ ਅਬਦਲ ਹੈ।')

ch(264,'Fame spreading like light and flowers','ਚਾਨਣ ਅਤੇ ਫੁੱਲਾਂ ਵਾਂਗ ਫੈਲਦੀ ਕੀਰਤਿ',
   'Divine fame is imagined as bright and fragrant across many places: milk, moonlight, a swan, diamond, flowing water, silver and flowers supply its comparisons. The stanza makes praise travel through a richly patterned landscape.',
   'ਰੱਬੀ ਕੀਰਤਿ ਅਨੇਕ ਥਾਵਾਂ ਉੱਤੇ ਚਮਕੀਲੀ ਅਤੇ ਸੁਗੰਧੀ ਸੋਚੀ ਹੈ: ਦੁੱਧ, ਚਾਨਣੀ, ਹੰਸ, ਹੀਰਾ, ਵਗਦਾ ਪਾਣੀ, ਚਾਂਦੀ ਅਤੇ ਫੁੱਲ ਉਸ ਦੀਆਂ ਉਪਮਾਵਾਂ ਹਨ। ਛੰਦ ਨਮੂਨਿਆਂ-ਭਰੇ ਭੂ-ਦ੍ਰਿਸ਼ ਵਿੱਚ ਉਸਤਤ ਨੂੰ ਯਾਤਰਾ ਕਰਾਉਂਦਾ ਹੈ।',
   'Milk in the milk-ocean and buttermilk at Chhattraner begin the white, luminous imagery; the moon by the Kalindri’s bank continues it. Swan and diamond comparisons accompany the next place-names, and a Ganga-like stream mingles with the seven seas.',
   'ਖੀਰ-ਸਮੁੰਦਰ ਦਾ ਦੁੱਧ ਅਤੇ ਛਤ੍ਰਾਨੇਰ ਦੀ ਛਾਛ ਚਿੱਟੇ, ਚਮਕੀਲੇ ਬਿੰਬ ਸ਼ੁਰੂ ਕਰਦੇ ਹਨ; ਕਾਲਿੰਦ੍ਰੀ ਦੇ ਕੰਢੇ ਚੰਦ ਉਨ੍ਹਾਂ ਨੂੰ ਅੱਗੇ ਲੈਂਦਾ ਹੈ। ਅਗਲੇ ਥਾਂ-ਨਾਂਵਾਂ ਨਾਲ ਹੰਸ ਅਤੇ ਹੀਰੇ ਦੀਆਂ ਉਪਮਾਵਾਂ ਹਨ, ਅਤੇ ਗੰਗਾ ਵਰਗੀ ਧਾਰ ਸੱਤਾਂ ਸਮੁੰਦਰਾਂ ਨਾਲ ਰਲਦੀ ਹੈ।',
   'Mercury at Palaogarh, silver at Rampur and sora at Surangabad extend the gleaming series. Champa at Chanderi fort and moonlight at Chandagarh lead to the final explicit subject: Your fame blooms like malti flowers. The last clause reveals what all the comparisons have been describing.',
   'ਪਲਾਊਗੜ੍ਹ ਦਾ ਪਾਰਾ, ਰਾਮਪੁਰ ਦੀ ਚਾਂਦੀ ਅਤੇ ਸੁਰੰਗਾਬਾਦ ਦਾ ਸੋਰਾ ਚਮਕ ਦੀ ਲੜੀ ਵਧਾਉਂਦੇ ਹਨ। ਚੰਦੇਰੀ ਕੋਟ ਦਾ ਚੰਪਾ ਅਤੇ ਚਾਂਦਾਗੜ੍ਹ ਦੀ ਚਾਨਣੀ ਅੰਤਲੇ ਸਪਸ਼ਟ ਵਿਸ਼ੇ ਤੱਕ ਲੈ ਜਾਂਦੇ ਹਨ: ਤੇਰੀ ਕੀਰਤਿ ਮਾਲਤੀ ਵਾਂਗ ਫੁੱਲ ਰਹੀ ਹੈ। ਅੰਤਲਾ ਉਪਵਾਕ ਦੱਸਦਾ ਹੈ ਕਿ ਸਾਰੀਆਂ ਉਪਮਾਵਾਂ ਕਿਸ ਦਾ ਵਰਣਨ ਕਰਦੀਆਂ ਸਨ।',
   'Both commentaries read the landscape through the brightness and spread of keerti. Harbans Singh supplies detailed place identifications and cites Mahan Kosh for Chhattraner; that dictionary is a mediated citation here, not a third source independently read. The lesson therefore retains the pinned place-names without asserting that each has been matched to a present-day municipality. Recurrent consonants and paired places/materials carry the praise as much as geographical information does.',
   'ਦੋਵੇਂ ਟੀਕੇ ਭੂ-ਦ੍ਰਿਸ਼ ਨੂੰ ਕੀਰਤਿ ਦੀ ਉਜਲਤਾ ਅਤੇ ਫੈਲਾਅ ਰਾਹੀਂ ਪੜ੍ਹਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਵਿਸਥਾਰ ਨਾਲ ਥਾਂ-ਪਛਾਣਾਂ ਦੇ ਕੇ ਛਤ੍ਰਾਨੇਰ ਲਈ ਮਹਾਨ ਕੋਸ਼ ਦਾ ਹਵਾਲਾ ਦਿੰਦੇ ਹਨ; ਉਹ ਕੋਸ਼ ਇੱਥੇ ਵਿਚੋਲਾ ਹਵਾਲਾ ਹੈ, ਵੱਖ ਪੜ੍ਹਿਆ ਤੀਜਾ ਸਰੋਤ ਨਹੀਂ। ਇਸ ਲਈ ਸਿੱਖਿਆ ਮੂਲ ਥਾਂ-ਨਾਂ ਰੱਖਦੀ ਹੈ, ਹਰ ਇੱਕ ਨੂੰ ਅੱਜ ਦੀ ਨਗਰਪਾਲਿਕਾ ਨਾਲ ਮਿਲਾਇਆ ਹੋਣ ਦਾ ਦਾਅਵਾ ਨਹੀਂ ਕਰਦੀ। ਮੁੜਦੇ ਅੱਖਰ ਅਤੇ ਥਾਂ/ਪਦਾਰਥ ਦੇ ਜੋੜ ਉਸਤਤ ਨੂੰ ਭੂਗੋਲ ਜਿੰਨਾ ਹੀ ਚਲਾਉਂਦੇ ਹਨ।')

ch(265,'A second landscape of shining praise','ਚਮਕਦੀ ਉਸਤਤ ਦਾ ਦੂਜਾ ਭੂ-ਦ੍ਰਿਸ਼',
   'Crystal, glass, snow, a white garland, swans, sandalwood and moonlight picture the brilliance of Divine fame. Place after place becomes a setting where that radiance is seen and admired.',
   'ਬਿਲੌਰ, ਕੱਚ, ਬਰਫ਼, ਚਿੱਟਾ ਹਾਰ, ਹੰਸ, ਚੰਦਨ ਅਤੇ ਚਾਨਣੀ ਰੱਬੀ ਕੀਰਤਿ ਦਾ ਤੇਜ ਚਿੱਤਰਦੇ ਹਨ। ਇੱਕ ਪਿੱਛੋਂ ਇੱਕ ਥਾਂ ਉਸ ਚਾਨਣ ਨੂੰ ਵੇਖਣ ਅਤੇ ਸਰਾਹੁਣ ਦਾ ਖੇਤਰ ਬਣਦੀ ਹੈ।',
   'The first row pairs crystal-like brilliance with Kailas, Kamaungarh and Kansipur, then glass with Surangabad. The next moves to Himalayan snow, Har’s garland near Halba and the swan at Hajipur, whose appearance draws the gaze.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਬਿਲੌਰ ਵਰਗੀ ਚਮਕ ਨੂੰ ਕੈਲਾਸ, ਕਮਾਂਊਗੜ੍ਹ ਅਤੇ ਕਾਂਸੀਪੁਰ ਨਾਲ, ਫਿਰ ਕੱਚ ਨੂੰ ਸੁਰੰਗਾਬਾਦ ਨਾਲ ਜੋੜਦੀ ਹੈ। ਅਗਲੀ ਹਿਮਾਲੇ ਦੀ ਬਰਫ਼, ਹਲਬਾ ਨੇੜੇ ਹਰ ਦਾ ਹਾਰ ਅਤੇ ਹਾਜੀਪੁਰ ਦੇ ਹੰਸ ਵੱਲ ਜਾਂਦੀ ਹੈ, ਜਿਸ ਨੂੰ ਵੇਖ ਕੇ ਚਿੱਤ ਮੋਹਿਆ ਜਾਂਦਾ ਹੈ।',
   'Sandalwood at Champavati, the moon at Chandragir and moonlight at Chandagarh extend the luminous pattern. Ganga-like flow and a heron comparison conclude in the declaration that Your fame’s brightness shines beautifully. The subject remains keerti rather than the physical body of the Divine.',
   'ਚੰਪਾਵਤੀ ਦਾ ਚੰਦਨ, ਚੰਦ੍ਰਾਗਿਰ ਦਾ ਚੰਦ ਅਤੇ ਚਾਂਦਾਗੜ੍ਹ ਦੀ ਚਾਨਣੀ ਉਜਲੇ ਨਮੂਨੇ ਵਧਾਉਂਦੇ ਹਨ। ਗੰਗਾ ਵਰਗੀ ਧਾਰ ਅਤੇ ਬਗਲੇ ਦੀ ਉਪਮਾ ਅੰਤ ਵਿੱਚ ਤੇਰੀ ਕੀਰਤਿ ਦੀ ਉਜਿਆਰੀ ਸੁਹਣੀ ਸੋਭਣ ਦਾ ਕਥਨ ਦਿੰਦੀਆਂ ਹਨ। ਵਿਸ਼ਾ ਕੀਰਤਿ ਹੀ ਹੈ, ਪ੍ਰਭੂ ਦੀ ਦੇਹ ਨਹੀਂ।',
   'Harbans Singh and Sardara Singh both explain Har’s garland through Shiva’s white serpent ornament and the final bird image through whiteness. These are literary comparisons within a radiance motif, not rankings of human skin colours or communities. Their geographical glosses are retained as commentary context, while the pinned names remain primary. The repeated “like” structure makes the stanza an extended comparison rather than a claim that the One is literally glass, snow or stone.',
   'ਹਰਬੰਸ ਸਿੰਘ ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ ਦੋਵੇਂ ਹਰ ਦੇ ਹਾਰ ਨੂੰ ਸ਼ਿਵ ਦੇ ਚਿੱਟੇ ਸੱਪ-ਹਾਰ ਅਤੇ ਅੰਤਲੇ ਪੰਛੀ ਨੂੰ ਚਿੱਟੇਪਣ ਰਾਹੀਂ ਕਰਦੇ ਹਨ। ਇਹ ਤੇਜ ਦੇ ਵਿਸ਼ੇ ਦੀਆਂ ਸਾਹਿਤਕ ਉਪਮਾਵਾਂ ਹਨ, ਮਨੁੱਖੀ ਰੰਗਾਂ ਜਾਂ ਭਾਈਚਾਰਿਆਂ ਦੇ ਦਰਜੇ ਨਹੀਂ। ਉਨ੍ਹਾਂ ਦੇ ਭੂਗੋਲਕ ਅਰਥ ਟੀਕੇ ਦੇ ਸੰਦਰਭ ਵਜੋਂ ਹਨ; ਮੂਲ ਨਾਂ ਪਹਿਲ ਰਹਿੰਦੇ ਹਨ। ਮੁੜਦਾ ਸੀ/ਕੈਸੀ ਢੰਗ ਛੰਦ ਨੂੰ ਲੰਮੀ ਉਪਮਾ ਬਣਾਉਂਦਾ ਹੈ, ਇੱਕ ਦੇ ਸ਼ਾਬਦਿਕ ਕੱਚ, ਬਰਫ਼ ਜਾਂ ਪੱਥਰ ਹੋਣ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।')

ch(266,'Every place, no final measure of praise','ਹਰ ਥਾਂ, ਕੀਰਤਿ ਦਾ ਕੋਈ ਅੰਤਲਾ ਮਾਪ ਨਹੀਂ',
   'Peoples from many lands and ascetics sustained by breath appear in the final Kabit’s praise. Wherever one travels, the One is present; no device, formula or completed account can measure this splendour.',
   'ਅਨੇਕ ਦੇਸਾਂ ਦੇ ਲੋਕ ਅਤੇ ਪਵਨ-ਆਹਾਰੀ ਤਪਸੀ ਅੰਤਲੇ ਕਬਿਤ ਦੀ ਉਸਤਤ ਵਿੱਚ ਆਉਂਦੇ ਹਨ। ਜਿੱਥੇ ਵੀ ਜਾਈਏ, ਇੱਕ ਹਾਜ਼ਰ ਹੈ; ਕੋਈ ਜੰਤਰ, ਮੰਤਰ ਜਾਂ ਮੁਕੰਮਲ ਲੇਖਾ ਇਸ ਪ੍ਰਤਾਪ ਦਾ ਮਾਪ ਨਹੀਂ ਪਾਉਂਦਾ।',
   'The first row names Fara/Firangi, Farasis/durangi and Makran/mridangi in the act of singing. The next names Bhakhari, Kandhari, Gor, Gakhari and Gardej, then those who take air as food. The diversity of practitioners remains part of the praise.',
   'ਪਹਿਲੀ ਪੰਕਤੀ ਫਰਾ/ਫਿਰੰਗੀ, ਫਰਾਸੀਸ/ਦੁਰੰਗੀ ਅਤੇ ਮਕਰਾਨ/ਮ੍ਰਿਦੰਗੀ ਨੂੰ ਗਾਉਣ ਦੇ ਕਰਮ ਵਿੱਚ ਲੈਂਦੀ ਹੈ। ਅਗਲੀ ਭਖਰੀ, ਕੰਧਾਰੀ, ਗੋਰ, ਗਖਰੀ ਅਤੇ ਗਰਦੇਜ, ਫਿਰ ਪਵਨ ਦੇ ਆਹਾਰੀ ਗਿਣਦੀ ਹੈ। ਸਾਧਕਾਂ ਦੀ ਭਿੰਨਤਾ ਉਸਤਤ ਦਾ ਹਿੱਸਾ ਰਹਿੰਦੀ ਹੈ।',
   'The third row travels through the east, Palau, Kamrup and Kamau, then states presence in every place one goes. The ending praises complete splendour and freedom from the heat or compulsion of yantra and mantra, concluding that Divine fame has no attainable far shore.',
   'ਤੀਜੀ ਪੰਕਤੀ ਪੂਰਬ, ਪਲਾਊਂ, ਕਾਮਰੂਪ ਅਤੇ ਕਮਾਊਂ ਰਾਹੀਂ ਜਾਂਦੀ, ਫਿਰ ਜਿੱਥੇ ਵੀ ਜਾਈਏ ਹਰ ਥਾਂ ਹਾਜ਼ਰੀ ਕਹਿੰਦੀ ਹੈ। ਅੰਤ ਪੂਰਨ ਪ੍ਰਤਾਪ ਅਤੇ ਜੰਤਰ-ਮੰਤਰ ਦੇ ਤਾਪ ਜਾਂ ਵੱਸ ਤੋਂ ਰਹਿਤਤਾ ਦੀ ਉਸਤਤ ਕਰਕੇ ਕੀਰਤਿ ਦਾ ਪਾਰ ਨਾ ਪਾਇਆ ਜਾਣਾ ਕਹਿੰਦਾ ਹੈ।',
   'The local ਦੁਰੰਗੀ explanations differ sharply. Harbans Singh describes two-faced conduct in his Farasis gloss; Sardara Singh identifies an American “Farasis/San Francisco” locality and interprets two colours or mixed complexions. These are reported commentary choices, not verified identifications or traits endorsed about any people. The exact phrase remains open for qualified review. The stanza’s secure conclusion is universal presence beyond ritual control, not an ethnic characterization.',
   'ਸਥਾਨਕ ਦੁਰੰਗੀ ਦੇ ਅਰਥ ਬਹੁਤ ਵੱਖ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਫਰਾਸੀਸ ਦੇ ਅਰਥ ਵਿੱਚ ਦੋ-ਰੰਗੇ ਚਾਲ-ਚਲਣ ਦੀ ਬੋਲੀ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਅਮਰੀਕਾ ਦਾ ਫਰਾਂਸਿਸਕੋ-ਸਬੰਧੀ ਥਾਂ-ਨਾਂ ਦੇ ਕੇ ਦੋ ਰੰਗ ਜਾਂ ਮਿਲਵੇਂ ਰੰਗਤਾਂ ਕਰਦੇ ਹਨ। ਇਹ ਟੀਕਾਕਾਰਾਂ ਦੀਆਂ ਦੱਸੀਆਂ ਚੋਣਾਂ ਹਨ, ਜਾਂਚੀਆਂ ਪਛਾਣਾਂ ਜਾਂ ਕਿਸੇ ਲੋਕ ਬਾਰੇ ਮੰਨੇ ਸੁਭਾਵ ਨਹੀਂ। ਸਹੀ ਪਦ-ਸਬੰਧ ਯੋਗ ਸਮੀਖਿਆ ਲਈ ਖੁੱਲ੍ਹਾ ਹੈ। ਛੰਦ ਦਾ ਪੱਕਾ ਅੰਤ ਰੀਤੀ ਕਾਬੂ ਤੋਂ ਪਰੇ ਸਰਬ-ਹਾਜ਼ਰੀ ਹੈ, ਕਿਸੇ ਕੌਮ ਦਾ ਸੁਭਾਵ-ਚਿੱਤਰ ਨਹੀਂ।')

HEADINGS={
 'QJ3':{
  'title':{'en':'By Your grace: the long Tribhangi sequence','pa':'ਤੇਰੀ ਕਿਰਪਾ ਨਾਲ: ਲੰਮੀ ਤ੍ਰਿਭੰਗੀ ਲੜੀ'},
  'simple':{'en':'The invocation places a twenty-stanza martial praise sequence under Your grace. Its feminine imagery, named asura battles and repeated victory cries require attention to their own words and context.','pa':'ਸੰਬੋਧਨ ਵੀਹ ਛੰਦਾਂ ਦੀ ਜੁੱਧਕ ਉਸਤਤ ਨੂੰ ਤੇਰੀ ਕਿਰਪਾ ਹੇਠ ਰੱਖਦਾ ਹੈ। ਇਸ ਦੇ ਇਸਤ੍ਰੀ-ਰੂਪੀ ਬਿੰਬ, ਨਾਂਵਾਲੇ ਅਸੁਰ-ਜੁੱਧ ਅਤੇ ਮੁੜਦੀ ਜੈ-ਧੁਨੀ ਆਪਣੇ ਸ਼ਬਦਾਂ ਅਤੇ ਸੰਦਰਭ ਨਾਲ ਧਿਆਨ ਮੰਗਦੇ ਹਨ।'},
  'detailed':{'en':'Tva prasad invokes grace, and the heading names a long Tribhangi verse form. The pinned title reads ਦੀਘਰ; the inspected commentaries print ਦੀਰਘ. Local numbering runs from one to twenty, cumulative 211–230. The repeated refrain holds changing images of battle, beauty, rescue and dharam together.','pa':'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਕਿਰਪਾ ਦਾ ਸੰਬੋਧਨ ਹੈ ਅਤੇ ਸਿਰਲੇਖ ਲੰਮੇ ਤ੍ਰਿਭੰਗੀ ਛੰਦ ਦਾ ਨਾਂ ਹੈ। ਮੂਲ ਸਿਰਲੇਖ ਦੀਘਰ ਹੈ; ਵੇਖੇ ਟੀਕੇ ਦੀਰਘ ਛਾਪਦੇ ਹਨ। ਸਥਾਨਕ ਅੰਕ ਇੱਕ ਤੋਂ ਵੀਹ ਅਤੇ ਲਗਾਤਾਰ 211–230 ਹਨ। ਮੁੜਦੀ ਟੇਕ ਜੁੱਧ, ਛਬਿ, ਉੱਧਾਰ ਅਤੇ ਧਰਮ ਦੇ ਬਦਲਦੇ ਬਿੰਬ ਇਕੱਠੇ ਰੱਖਦੀ ਹੈ।'},
  'deep':{'en':'The sources are not interchangeable. Harbans Singh explains this section through Durga/Chandi imagery and, explicitly at 218, the power of the One Formless. Sardara Singh’s PDF 42 note withholds arth for 211–230, reports a Chandi-praise reading and a Bhai Kahn Singh/Khalsa Diwan proposal about placement in Chandi Charitar. Those historical reports are mediated by his note; the cited third-party work was not independently read. This manuscript retains the pinned order and feminine language without announcing agreement between the sources or deciding the placement dispute.','pa':'ਸਰੋਤ ਇੱਕ-ਦੂਜੇ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦੇ। ਹਰਬੰਸ ਸਿੰਘ ਇਹ ਭਾਗ ਦੁਰਗਾ/ਚੰਡੀ ਦੇ ਬਿੰਬਾਂ ਰਾਹੀਂ ਅਤੇ 218 ਉੱਤੇ ਸਪਸ਼ਟ ਇਕ ਨਿਰੰਕਾਰ ਦੀ ਸ਼ਕਤੀ ਵਜੋਂ ਖੋਲ੍ਹਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਦਾ PDF 42 ਨੋਟ 211–230 ਦੇ ਅਰਥ ਰੋਕਦਾ, ਚੰਡੀ-ਉਸਤਤ ਵਾਲੀ ਪੜ੍ਹਤ ਅਤੇ ਭਾਈ ਕਾਨ੍ਹ ਸਿੰਘ/ਖ਼ਾਲਸਾ ਦੀਵਾਨ ਦੀ ਚੰਡੀ ਚਰਿਤ੍ਰ ਵਿੱਚ ਸਥਾਨ ਬਾਰੇ ਤਜਵੀਜ਼ ਦੱਸਦਾ ਹੈ। ਉਹ ਇਤਿਹਾਸਕ ਖ਼ਬਰਾਂ ਉਨ੍ਹਾਂ ਦੇ ਨੋਟ ਰਾਹੀਂ ਹਨ; ਹਵਾਲੇ ਵਾਲਾ ਤੀਜਾ ਗ੍ਰੰਥ ਵੱਖ ਨਹੀਂ ਪੜ੍ਹਿਆ। ਇਹ ਖਰੜਾ ਮੂਲ ਕ੍ਰਮ ਅਤੇ ਇਸਤ੍ਰੀ-ਭਾਸ਼ਾ ਰੱਖਦਾ ਹੈ; ਸਰੋਤਾਂ ਦੀ ਸਹਿਮਤੀ ਨਹੀਂ ਘੋਸ਼ਿਤ ਕਰਦਾ ਅਤੇ ਸਥਾਨ ਦਾ ਵਿਵਾਦ ਨਹੀਂ ਨਿਬੇੜਦਾ।'}
 },
 'GT0':{
  'title':{'en':'By Your grace: Padhri and the measure of speech','pa':'ਤੇਰੀ ਕਿਰਪਾ ਨਾਲ: ਪਾਧੜੀ ਅਤੇ ਬੋਲ ਦੀ ਹੱਦ'},
  'simple':{'en':'The metre changes to Padhri for twelve stanzas about creation, Divine attributes and the limits of knowing. The first stanza asks for understanding, and the last places even the greatest beings in service.','pa':'ਬਾਰਾਂ ਛੰਦਾਂ ਲਈ ਰੂਪ ਪਾਧੜੀ ਹੁੰਦਾ ਹੈ; ਵਿਸ਼ੇ ਰਚਨਾ, ਰੱਬੀ ਗੁਣ ਅਤੇ ਜਾਣਨ ਦੀ ਹੱਦ ਹਨ। ਪਹਿਲਾ ਛੰਦ ਸਮਝ ਮੰਗਦਾ ਅਤੇ ਅੰਤਲਾ ਵੱਡੀਆਂ ਹਸਤੀਆਂ ਨੂੰ ਵੀ ਸੇਵਾ ਵਿੱਚ ਰੱਖਦਾ ਹੈ।'},
  'detailed':{'en':'The invocation continues under grace, while the local metre count begins at one and ends at twelve, cumulative 231–242. Denials of caste, body and exclusive religious enclosure stand beside mercy, giving and nurture. The heading marks a new poetic movement rather than supplying an answer label for the earlier dohras.','pa':'ਕਿਰਪਾ ਦਾ ਸੰਬੋਧਨ ਜਾਰੀ ਹੈ, ਪਰ ਸਥਾਨਕ ਛੰਦ-ਗਿਣਤੀ ਇੱਕ ਤੋਂ ਬਾਰਾਂ, ਲਗਾਤਾਰ 231–242, ਹੈ। ਜਾਤ, ਦੇਹ ਅਤੇ ਵਿਸ਼ੇਸ਼ ਧਾਰਮਿਕ ਘੇਰੇ ਦੇ ਨਕਾਰ ਨਾਲ ਦਇਆ, ਦਾਤ ਅਤੇ ਪਾਲਣਾ ਹਨ। ਸਿਰਲੇਖ ਨਵੀਂ ਕਾਵਿ-ਚਾਲ ਦੱਸਦਾ ਹੈ, ਪਹਿਲੇ ਦੋਹਰਿਆਂ ਲਈ ਉੱਤਰ ਦਾ ਨਾਂ ਨਹੀਂ ਜੋੜਦਾ।'},
  'deep':{'en':'Harbans Singh PDF 213 and Sardara Singh PDF 43 both return to local explanation with this sequence. Their agreement on the broad praise does not erase differences in speaker, word form or grammatical subject at 231, 233–234 and 240–241. Each is retained at its own stanza. The movement from a request to speak toward repeated neti makes limited but responsible explanation part of the poem’s own concern.','pa':'ਹਰਬੰਸ ਸਿੰਘ PDF 213 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ PDF 43 ਦੋਵੇਂ ਇਸ ਲੜੀ ਨਾਲ ਸਥਾਨਕ ਅਰਥ ਮੁੜ ਦਿੰਦੇ ਹਨ। ਵੱਡੀ ਉਸਤਤ ਉੱਤੇ ਸਾਂਝ 231, 233–234 ਅਤੇ 240–241 ਦੇ ਵਕਤਾ, ਪਦ-ਰੂਪ ਜਾਂ ਕਰਤਾ ਵਾਲੇ ਫ਼ਰਕ ਨਹੀਂ ਮਿਟਾਉਂਦੀ। ਹਰੇਕ ਆਪਣੇ ਛੰਦ ਉੱਤੇ ਰੱਖਿਆ ਹੈ। ਬੋਲਣ ਦੀ ਬੇਨਤੀ ਤੋਂ ਮੁੜਦੇ ਨੇਤਿ ਤੱਕ ਦੀ ਚਾਲ ਸੀਮਿਤ ਪਰ ਜ਼ਿੰਮੇਵਾਰ ਵਿਆਖਿਆ ਨੂੰ ਕਾਵਿ ਦੀ ਆਪਣੀ ਚਿੰਤਾ ਬਣਾਉਂਦੀ ਹੈ।'}
 },
 'YWE':{
  'title':{'en':'By Your grace: Savaiye on provision and love','pa':'ਤੇਰੀ ਕਿਰਪਾ ਨਾਲ: ਪਾਲਣਾ ਅਤੇ ਪ੍ਰੇਮ ਦੇ ਸਵੱਯੇ'},
  'simple':{'en':'Ten Savaiye praise care that continues despite wrongdoing, protection that precedes human power, and love beyond proud calculation. The sequence closes by questioning religious exertion without remembrance of Akaal.','pa':'ਦਸ ਸਵੱਯੇ ਦੋਖਾਂ ਦੇ ਬਾਵਜੂਦ ਚੱਲਦੀ ਪਾਲਣਾ, ਮਨੁੱਖੀ ਬਲ ਤੋਂ ਪਹਿਲਾਂ ਦੀ ਰੱਖਿਆ ਅਤੇ ਹੰਕਾਰੀ ਲੇਖੇ ਤੋਂ ਪਰੇ ਪ੍ਰੇਮ ਦੀ ਉਸਤਤ ਕਰਦੇ ਹਨ। ਲੜੀ ਅਕਾਲ ਦੇ ਸਿਮਰਨ ਤੋਂ ਬਿਨਾ ਧਾਰਮਿਕ ਜਤਨ ਨੂੰ ਸਵਾਲ ਕਰਕੇ ਮੁੱਕਦੀ ਹੈ।'},
  'detailed':{'en':'Tva prasad invokes grace and Savaiye names the verse form. The local count runs one to ten, cumulative 243–252. The paired rows move from nurture and mercy through the limits of great knowers to complete love, contemplation and the critique of practices treated as sufficient in themselves.','pa':'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਕਿਰਪਾ ਦਾ ਸੰਬੋਧਨ ਅਤੇ ਸ੍ਵੱਯੇ ਛੰਦ-ਰੂਪ ਦਾ ਨਾਂ ਹੈ। ਸਥਾਨਕ ਗਿਣਤੀ ਇੱਕ ਤੋਂ ਦਸ ਅਤੇ ਲਗਾਤਾਰ 243–252 ਹੈ। ਜੋੜੀਆਂ ਪੰਕਤੀਆਂ ਪਾਲਣਾ ਅਤੇ ਦਇਆ ਤੋਂ ਵੱਡੇ ਗਿਆਤਿਆਂ ਦੀ ਹੱਦ ਰਾਹੀਂ ਪੂਰਨ ਪ੍ਰੇਮ, ਧਿਆਨ ਅਤੇ ਆਪਣੇ ਆਪ ਪੂਰੀਆਂ ਮੰਨੀਆਂ ਰੀਤਾਂ ਦੀ ਆਲੋਚਨਾ ਤੱਕ ਜਾਂਦੀਆਂ ਹਨ।'},
  'deep':{'en':'Harbans Singh PDF 217 and Sardara Singh PDF 45–46 mark this new sequence. The repeated Padmapati title changes grammatical role between 244 and 245, while other local differences concern time, wrongdoing, companionship and ascetic appearance. The lesson follows those local relations rather than imposing one glossary on all ten stanzas. Mercy and the limits of spiritual possession provide a connected reading across the sequence.','pa':'ਹਰਬੰਸ ਸਿੰਘ PDF 217 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ PDF 45–46 ਇਹ ਨਵੀਂ ਲੜੀ ਨਿਸ਼ਾਨਦੇਹ ਕਰਦੇ ਹਨ। ਮੁੜਦਾ ਪਦਮਾਪਤਿ ਖ਼ਿਤਾਬ 244 ਅਤੇ 245 ਵਿੱਚ ਵਿਆਕਰਨਕ ਭੂਮਿਕਾ ਬਦਲਦਾ ਹੈ; ਹੋਰ ਸਥਾਨਕ ਫ਼ਰਕ ਕਾਲ, ਦੋਖ, ਸਾਥ ਅਤੇ ਤਪਸੀ ਰੂਪ ਬਾਰੇ ਹਨ। ਸਿੱਖਿਆ ਸਾਰੇ ਦਸਾਂ ਉੱਤੇ ਇੱਕੋ ਸ਼ਬਦਾਵਲੀ ਥੋਪਣ ਦੀ ਥਾਂ ਸਥਾਨਕ ਸਬੰਧ ਮੰਨਦੀ ਹੈ। ਦਇਆ ਅਤੇ ਆਤਮਕ ਮਾਲਕੀ ਦੇ ਦਾਅਵੇ ਦੀ ਹੱਦ ਲੜੀ ਦੀ ਜੁੜੀ ਪੜ੍ਹਤ ਦਿੰਦੇ ਹਨ।'}
 },
 'SN9':{
  'title':{'en':'By Your grace: Kabits of power and worldwide praise','pa':'ਤੇਰੀ ਕਿਰਪਾ ਨਾਲ: ਬਲ ਅਤੇ ਸਰਬ-ਪਸਾਰੀ ਉਸਤਤ ਦੇ ਕਬਿਤ'},
  'simple':{'en':'Fourteen Kabits combine Divine power, searching comparisons, many peoples and luminous landscapes. Their expansive praise repeatedly returns to a presence whose final limit cannot be found.','pa':'ਚੌਦਾਂ ਕਬਿਤ ਰੱਬੀ ਬਲ, ਖੋਜੀ ਉਪਮਾਵਾਂ, ਅਨੇਕ ਲੋਕਾਂ ਅਤੇ ਉਜਲੇ ਭੂ-ਦ੍ਰਿਸ਼ਾਂ ਨੂੰ ਜੋੜਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੀ ਫੈਲਦੀ ਉਸਤਤ ਮੁੜ ਉਸ ਹਾਜ਼ਰੀ ਵੱਲ ਆਉਂਦੀ ਹੈ ਜਿਸ ਦਾ ਅੰਤਲਾ ਪਾਰ ਨਹੀਂ ਪਾਇਆ ਜਾਂਦਾ।'},
  'detailed':{'en':'Kabit identifies the verse form after the grace invocation. Local numbers one to fourteen correspond to cumulative 253–266. The sequence moves from death’s defeat and a catalogue of communities to questions of form and agency, then to bright images of keerti and a final statement of presence in every place.','pa':'ਕਿਰਪਾ ਦੇ ਸੰਬੋਧਨ ਪਿੱਛੋਂ ਕਬਿਤ ਛੰਦ-ਰੂਪ ਦਾ ਨਾਂ ਹੈ। ਸਥਾਨਕ ਇੱਕ ਤੋਂ ਚੌਦਾਂ ਅੰਕ ਲਗਾਤਾਰ 253–266 ਹਨ। ਲੜੀ ਕਾਲ ਦੀ ਹਾਰ ਅਤੇ ਲੋਕਾਂ ਦੀ ਸੂਚੀ ਤੋਂ ਰੂਪ ਤੇ ਕਰਨੀ ਦੇ ਸਵਾਲਾਂ, ਫਿਰ ਕੀਰਤਿ ਦੇ ਉਜਲੇ ਬਿੰਬਾਂ ਅਤੇ ਹਰ ਥਾਂ ਹਾਜ਼ਰੀ ਦੇ ਅੰਤਲੇ ਕਥਨ ਤੱਕ ਜਾਂਦੀ ਹੈ।'},
  'deep':{'en':'Harbans Singh PDF 225 and Sardara Singh PDF 49 introduce the Kabit sequence. Their detailed place-name glosses are part of the inspected commentary, but several differ or remain historically uncertain; no modern geographical consensus is manufactured. The recurrent questions and similes test language rather than furnish a literal atlas or anatomy of the Divine. Named alternative readings remain visible in Deep, including Machin, anasi/nijantar, desire, and durangi.','pa':'ਹਰਬੰਸ ਸਿੰਘ PDF 225 ਅਤੇ ਸਰਦਾਰਾ ਸਿੰਘ PDF 49 ਕਬਿਤ ਲੜੀ ਸ਼ੁਰੂ ਕਰਦੇ ਹਨ। ਥਾਂ-ਨਾਂਵਾਂ ਦੇ ਉਨ੍ਹਾਂ ਦੇ ਵਿਸਥਾਰੀ ਪਦਾਰਥ ਵੇਖੇ ਟੀਕੇ ਦਾ ਹਿੱਸਾ ਹਨ, ਪਰ ਕਈ ਵੱਖ ਜਾਂ ਇਤਿਹਾਸਕ ਤੌਰ ਉੱਤੇ ਅਣਪੱਕੇ ਹਨ; ਆਧੁਨਿਕ ਭੂਗੋਲ ਦੀ ਘੜੀ ਸਹਿਮਤੀ ਨਹੀਂ ਬਣਾਈ। ਮੁੜਦੇ ਸਵਾਲ ਅਤੇ ਉਪਮਾਵਾਂ ਭਾਸ਼ਾ ਦੀ ਪਹੁੰਚ ਪਰਖਦੇ ਹਨ, ਪ੍ਰਭੂ ਦਾ ਸ਼ਾਬਦਿਕ ਨਕਸ਼ਾ ਜਾਂ ਸਰੀਰ ਨਹੀਂ ਦਿੰਦੇ। ਮਚੀਨ, ਅਨਾਸੀ/ਨਿਜੰਤ੍ਰ, ਕਾਮਨਾ ਅਤੇ ਦੁਰੰਗੀ ਸਮੇਤ ਨਾਂਵਾਲੀਆਂ ਵਿਕਲਪੀ ਪੜ੍ਹਤਾਂ ਡੂੰਘੇ ਪੱਧਰ ਵਿੱਚ ਦਿੱਸਦੀਆਂ ਹਨ।'}
 }
}

GROUPS=[
 ('QJ3',211,230,'Long Tribhangi: fierce power, rescue and a contested placement','ਲੰਮੀ ਤ੍ਰਿਭੰਗੀ: ਪ੍ਰਚੰਡ ਸ਼ਕਤੀ, ਉੱਧਾਰ ਅਤੇ ਸਥਾਨ ਦਾ ਮਤਭੇਦ',
  'Choose one stanza where battle and rescue occur together. What does each clause add? Keep the feminine imagery and the two commentaries’ different roles visible. This learning prompt is separate from the original.',
  'ਉਹ ਛੰਦ ਚੁਣੋ ਜਿੱਥੇ ਜੁੱਧ ਅਤੇ ਉੱਧਾਰ ਇਕੱਠੇ ਹਨ। ਹਰ ਉਪਵਾਕ ਕੀ ਜੋੜਦਾ ਹੈ? ਇਸਤ੍ਰੀ-ਰੂਪੀ ਬਿੰਬ ਅਤੇ ਦੋ ਟੀਕਿਆਂ ਦੀਆਂ ਵੱਖ ਭੂਮਿਕਾਵਾਂ ਦਿੱਸਦੀਆਂ ਰੱਖੋ। ਇਹ ਸਿੱਖਣ ਦਾ ਸਵਾਲ ਮੂਲ ਤੋਂ ਵੱਖ ਹੈ।'),
 ('GT0',231,242,'Padhri: the unconfined giver and the limits of speech','ਪਾਧੜੀ: ਅਬੱਝ ਦਾਤਾ ਅਤੇ ਬੋਲ ਦੀ ਹੱਦ',
  'Read a denial of a limiting identity beside an affirmation of care. How do they qualify each other? Notice whether a source difference concerns a word, a speaker or the subject of a verb. This is an educational reflection.',
  'ਬੰਨ੍ਹਦੀ ਪਛਾਣ ਦਾ ਨਕਾਰ ਸੰਭਾਲ ਦੀ ਪੁਸ਼ਟੀ ਨਾਲ ਪੜ੍ਹੋ। ਉਹ ਇੱਕ-ਦੂਜੇ ਨੂੰ ਕਿਵੇਂ ਖੋਲ੍ਹਦੇ ਹਨ? ਵੇਖੋ ਸਰੋਤੀ ਫ਼ਰਕ ਸ਼ਬਦ, ਵਕਤਾ ਜਾਂ ਕਿਰਿਆ ਦੇ ਕਰਤਾ ਬਾਰੇ ਹੈ। ਇਹ ਸਿੱਖਿਆਤਮਕ ਵਿਚਾਰ ਹੈ।'),
 ('YWE',243,252,'Savaiye: sustaining mercy, full love and remembrance','ਸਵੱਯੇ: ਪਾਲਣ ਵਾਲੀ ਦਇਆ, ਪੂਰਨ ਪ੍ਰੇਮ ਅਤੇ ਸਿਮਰਨ',
  'Follow the movement from daily provision to full love and remembrance. Which detail prevents praise from becoming a claim that one can possess or control the Divine? This prompt is not part of the scripture.',
  'ਨਿੱਤ ਦੀ ਪਾਲਣਾ ਤੋਂ ਪੂਰਨ ਪ੍ਰੇਮ ਅਤੇ ਸਿਮਰਨ ਤੱਕ ਦੀ ਚਾਲ ਵੇਖੋ। ਕਿਹੜਾ ਵੇਰਵਾ ਉਸਤਤ ਨੂੰ ਪ੍ਰਭੂ ਦੀ ਮਾਲਕੀ ਜਾਂ ਕਾਬੂ ਦੇ ਦਾਅਵੇ ਤੋਂ ਰੋਕਦਾ ਹੈ? ਇਹ ਸਵਾਲ ਗੁਰਬਾਣੀ ਦਾ ਹਿੱਸਾ ਨਹੀਂ।'),
 ('SN9',253,266,'Kabits: searching language and the spread of keerti','ਕਬਿਤ: ਖੋਜੀ ਭਾਸ਼ਾ ਅਤੇ ਕੀਰਤਿ ਦਾ ਪਸਾਰਾ',
  'Compare one question, one place-name catalogue and one light or flower simile. How does each approach a reality it cannot fully measure? Distinguish the original wording from a commentator’s geographical identification. This is a separate learning reflection.',
  'ਇੱਕ ਸਵਾਲ, ਥਾਂ-ਨਾਂਵਾਂ ਦੀ ਇੱਕ ਲੜੀ ਅਤੇ ਚਾਨਣ ਜਾਂ ਫੁੱਲ ਦੀ ਇੱਕ ਉਪਮਾ ਮਿਲਾ ਕੇ ਵੇਖੋ। ਹਰ ਇੱਕ ਉਸ ਹਕੀਕਤ ਨੂੰ ਕਿਵੇਂ ਨੇੜੇ ਲਿਆਉਂਦਾ ਹੈ ਜਿਸ ਨੂੰ ਪੂਰਾ ਮਾਪ ਨਹੀਂ ਸਕਦਾ? ਮੂਲ ਸ਼ਬਦ ਅਤੇ ਟੀਕਾਕਾਰ ਦੀ ਭੂਗੋਲਕ ਪਛਾਣ ਵੱਖ ਪਛਾਣੋ। ਇਹ ਵੱਖਰਾ ਸਿੱਖਣ ਦਾ ਵਿਚਾਰ ਹੈ।')
]

NOTES=[]
def note(n,term,en,pa): NOTES.append((n,term,en,pa))
note(211,'ਰੰਮ ਕਪਰਦਨ','Harbans Singh explains a beautiful knot of hair. This is a bodily image within the feminine martial praise; Sardara supplies no local arth for it.','ਹਰਬੰਸ ਸਿੰਘ ਸੁੰਦਰ ਜੂੜਾ ਕਰਦੇ ਹਨ। ਇਹ ਇਸਤ੍ਰੀ-ਰੂਪੀ ਜੁੱਧਕ ਉਸਤਤ ਦਾ ਦੇਹੀ ਬਿੰਬ ਹੈ; ਸਰਦਾਰਾ ਇਸ ਦਾ ਸਥਾਨਕ ਅਰਥ ਨਹੀਂ ਦਿੰਦੇ।')
note(212,'ਧੂਮ੍ਰ','Harbans Singh identifies the compressed name with Dhumralochan in this battle sequence. The identification is commentarial, not an independently established history.','ਹਰਬੰਸ ਸਿੰਘ ਜੁੱਧ-ਲੜੀ ਵਿੱਚ ਇਸ ਸੰਖੇਪ ਨਾਂ ਨੂੰ ਧੂਮ੍ਰਲੋਚਨ ਨਾਲ ਪਛਾਣਦੇ ਹਨ। ਪਛਾਣ ਟੀਕੇ ਦੀ ਹੈ, ਵੱਖ ਸਾਬਤ ਕੀਤਾ ਇਤਿਹਾਸ ਨਹੀਂ।')
note(213,'ਲੰਕੁੜੀਆ','Identified as Hanuman by Harbans Singh at this locus. The pinned word is retained, and no additional episode is supplied.','ਹਰਬੰਸ ਸਿੰਘ ਇਸ ਥਾਂ ਹਨੂਮਾਨ ਨਾਲ ਪਛਾਣਦੇ ਹਨ। ਮੂਲ ਪਦ ਰੱਖਿਆ ਹੈ ਅਤੇ ਕੋਈ ਵਾਧੂ ਪ੍ਰਸੰਗ ਨਹੀਂ ਜੋੜਿਆ।')
note(214,'ਪੁਸਟ ਪ੍ਰਹਰਖਣਿ','Harbans Singh reads delight or encouragement for strong fighters here. Do not apply a destruction gloss merely because adjacent clauses describe battle.','ਹਰਬੰਸ ਸਿੰਘ ਇੱਥੇ ਬਲਵਾਨ ਜੋਧਿਆਂ ਲਈ ਪ੍ਰਸੰਨਤਾ ਜਾਂ ਹੌਸਲਾ ਲੈਂਦੇ ਹਨ। ਨਾਲ ਦੇ ਉਪਵਾਕ ਜੰਗ ਦੱਸਦੇ ਹਨ, ਇਸੇ ਕਾਰਨ ਨਾਸ ਦਾ ਅਰਥ ਨਹੀਂ ਲਾਉਣਾ।')
note(215,'ਸ੍ਰੋਣੰਤ','Blood in the stanza’s fierce battle imagery, following Harbans Singh’s local reading. The severity is retained rather than replaced by a generic peaceful metaphor.','ਹਰਬੰਸ ਸਿੰਘ ਦੀ ਸਥਾਨਕ ਪੜ੍ਹਤ ਅਨੁਸਾਰ ਛੰਦ ਦੇ ਤੀਖੇ ਜੰਗੀ ਬਿੰਬ ਵਿੱਚ ਖ਼ੂਨ। ਤੀਬਰਤਾ ਰੱਖੀ ਹੈ, ਆਮ ਸ਼ਾਂਤ ਉਪਮਾ ਨਾਲ ਨਹੀਂ ਬਦਲੀ।')
note(216,'ਸੈਹਥੀ','A spear or barchhi in Harbans Singh’s padarth, followed by armour in the same clause. This is a specific weapon term.','ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਪਦਾਰਥ ਵਿੱਚ ਬਰਛੀ, ਜਿਸ ਪਿੱਛੋਂ ਉਸੇ ਉਪਵਾਕ ਵਿੱਚ ਕਵਚ ਹੈ। ਇਹ ਖ਼ਾਸ ਸ਼ਸਤ੍ਰ ਦਾ ਪਦ ਹੈ।')
note(217,'ਦਾੜ੍ਹੀ ਪ੍ਰਦੰਤੇ','Pinned wording retained. Harbans Singh prints ਦਾਡਵੀ ਪ੍ਰਦੰਤੇ and develops pomegranate-seed-like teeth; that variant-dependent explanation is not a settled gloss of the pinned form.','ਮੂਲ ਲਿਖਤ ਰੱਖੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾਡਵੀ ਪ੍ਰਦੰਤੇ ਛਾਪ ਕੇ ਅਨਾਰ-ਦਾਣਿਆਂ ਵਰਗੇ ਦੰਦ ਕਰਦੇ ਹਨ; ਵੱਖ ਪਾਠ ਉੱਤੇ ਟਿਕਿਆ ਉਹ ਅਰਥ ਮੂਲ ਰੂਪ ਦਾ ਪੱਕਾ ਪਦਾਰਥ ਨਹੀਂ।')
note(218,'ਅਸ ਟਾਟ','The pinned spacing remains. Harbans Singh reads the corresponding joined expression through loud, intense laughter; it is not automatically an eightfold numerical claim.','ਮੂਲ ਵਿੱਥ ਰਹਿੰਦੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਸਬੰਧਤ ਜੁੜੇ ਪਦ ਨੂੰ ਉੱਚੇ ਤਿੱਖੇ ਹਾਸੇ ਰਾਹੀਂ ਲੈਂਦੇ ਹਨ; ਇਹ ਆਪੇ ਅੱਠ-ਗੁਣੀ ਗਿਣਤੀ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।')
note(219,'ਕਾਵਰੂ ਕੁਮਾਰੇ','Harbans Singh identifies a maiden associated with Kamrup. This is an attributed local identification rather than a separately verified modern place claim.','ਹਰਬੰਸ ਸਿੰਘ ਕਾਮਰੂਪ ਨਾਲ ਜੁੜੀ ਕੁਮਾਰੀ ਦੀ ਪਛਾਣ ਦਿੰਦੇ ਹਨ। ਇਹ ਨਾਂ-ਸਹਿਤ ਸਥਾਨਕ ਪਛਾਣ ਹੈ, ਵੱਖ ਜਾਂਚੀ ਅੱਜ ਦੀ ਥਾਂ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।')
note(220,'ਤਰਕ ਬਿਤਰਕਣਿ','Exact lexical relation unresolved. Harbans Singh explains removal, but the noun in the inspected small-print gloss remains uncertain; no invented object of removal is supplied.','ਸਹੀ ਸ਼ਬਦੀ ਸਬੰਧ ਅਣਸੁਲਝਿਆ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਹਟਾਉਣਾ ਕਰਦੇ ਹਨ, ਪਰ ਵੇਖੇ ਛੋਟੇ ਛਾਪੇ ਦਾ ਨਾਂਵ ਅਣਪੱਕਾ ਹੈ; ਹਟਾਏ ਜਾਣ ਵਾਲਾ ਕਰਮ ਘੜਿਆ ਨਹੀਂ।')
note(221,'ਸੁੰਭ ਚਕ੍ਰਤਨਿ','The pinned refrain names Sumbh here and again in its final phrase. Both inspected prints put Nisumbh in that second position; the pinned repetition is not corrected.','ਮੂਲ ਟੇਕ ਇੱਥੇ ਸੁੰਭ ਅਤੇ ਅੰਤਲੇ ਉਪਵਾਕ ਵਿੱਚ ਫਿਰ ਸੁੰਭ ਲੈਂਦੀ ਹੈ। ਦੋਵੇਂ ਵੇਖੇ ਛਾਪੇ ਦੂਜੇ ਸਥਾਨ ਨਿਸੁੰਭ ਦਿੰਦੇ ਹਨ; ਮੂਲ ਦੁਹਰਾਵਾ ਸੋਧਿਆ ਨਹੀਂ।')
note(222,'ਸੁਕ ਸਰ ਨਾਸੇ','A parrot-like nose in Harbans Singh’s local explanation. The nose/appearance context prevents a mechanical “destroying” interpretation of naase.','ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਸਥਾਨਕ ਅਰਥ ਵਿੱਚ ਤੋਤੇ ਵਰਗਾ ਨੱਕ। ਨੱਕ ਅਤੇ ਛਬਿ ਦਾ ਸੰਦਰਭ ਨਾਸੇ ਨੂੰ ਮਸ਼ੀਨੀ ਢੰਗ ਨਾਲ ਨਾਸ ਕਰਨਾ ਲੈਣ ਤੋਂ ਰੋਕਦਾ ਹੈ।')
note(223,'ਰਿੱਝੈ','Harbans Singh’s local battle arth concerns the enemy’s tormented or crushed mind and body. A pleasurable gloss from another passage should not be imported.','ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਜੰਗੀ ਅਰਥ ਵੈਰੀ ਦੇ ਦੁਖੀ ਜਾਂ ਮਥੇ ਮਨ-ਤਨ ਨਾਲ ਹੈ। ਹੋਰ ਪਾਠ ਦਾ ਪ੍ਰਸੰਨਤਾ ਵਾਲਾ ਅਰਥ ਇੱਥੇ ਨਹੀਂ ਲਿਆਉਣਾ।')
note(224,'ਪ੍ਰਲੈ ਪ੍ਰਜੁੰਸਨ','Harbans Singh reads overcoming or destroying pralai itself. The phrase exceeds simply causing an ordinary destructive event.','ਹਰਬੰਸ ਸਿੰਘ ਪ੍ਰਲੈ ਨੂੰ ਹੀ ਪਾਰ ਜਾਂ ਨਾਸ ਕਰਨਾ ਲੈਂਦੇ ਹਨ। ਪਦ ਨਿਰਾ ਆਮ ਸੰਹਾਰਕ ਘਟਨਾ ਲਿਆਉਣ ਤੋਂ ਵੱਧ ਹੈ।')
note(225,'ਅਨੰਗੀ','Without a body in the local explanation, adjoining warrior and arrow-bearing imagery. The juxtaposition is preserved rather than harmonized into a literal anatomy.','ਸਥਾਨਕ ਅਰਥ ਵਿੱਚ ਦੇਹ ਤੋਂ ਰਹਿਤ, ਨਾਲ ਜੋਧਾ ਅਤੇ ਤੀਰਧਾਰੀ ਬਿੰਬ ਹਨ। ਇਹ ਨੇੜਤਾ ਰੱਖੀ ਹੈ, ਸ਼ਾਬਦਿਕ ਸਰੀਰ ਵਿੱਚ ਮਿਲਾਈ ਨਹੀਂ।')
note(226,'ਉਨਤਨ ਨਾਸੇ','Harbans Singh explains an elevated or long nose. This is a beauty image, not a claim about destroying the proud or lofty.','ਹਰਬੰਸ ਸਿੰਘ ਉੱਚਾ ਜਾਂ ਲੰਮਾ ਨੱਕ ਕਰਦੇ ਹਨ। ਇਹ ਛਬਿ ਦਾ ਬਿੰਬ ਹੈ, ਹੰਕਾਰੀ ਜਾਂ ਉੱਚਿਆਂ ਨੂੰ ਨਾਸ ਕਰਨ ਦਾ ਦਾਅਵਾ ਨਹੀਂ।')
note(227,'ਸਾਧ ਪ੍ਰਦਛਨ','Harbans Singh gives circumambulation of the saintly. The unexpected deference is reported rather than silently replaced by a general protection gloss.','ਹਰਬੰਸ ਸਿੰਘ ਸਾਧਾਂ ਦੀ ਪਰਿਕ੍ਰਮਾ ਦਿੰਦੇ ਹਨ। ਖ਼ਾਸ ਆਦਰ ਵਿੱਚ ਝੁਕਣਾ ਦੱਸਿਆ ਹੈ, ਆਮ ਰੱਖਿਆ ਦੇ ਅਰਥ ਨਾਲ ਚੁੱਪਚਾਪ ਨਹੀਂ ਬਦਲਿਆ।')
note(228,'ਬਾਘ','The pinned animal-roar word remains. Harbans Singh’s running arth expands it to a horse roaring like a lion; that expansion is not inserted into the original.','ਮੂਲ ਪਸ਼ੂ-ਗਰਜ ਦਾ ਪਦ ਰਹਿੰਦਾ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਅਰਥ ਸ਼ੇਰ ਵਾਂਗ ਗਰਜਦੀ ਘੋੜੀ ਤੱਕ ਵਧਾਉਂਦਾ ਹੈ; ਉਹ ਵਿਸਤਾਰ ਮੂਲ ਵਿੱਚ ਨਹੀਂ ਪਾਇਆ।')
note(229,'ਕਾਲ ਕਟੇ','The cutting of kaal or death extends the victory language beyond the named asuras. It remains a theological-poetic claim rather than an assurance against ordinary human mortality.','ਕਾਲ ਜਾਂ ਮੌਤ ਦਾ ਕੱਟਣਾ ਜਿੱਤ ਦੀ ਬੋਲੀ ਨੂੰ ਨਾਂਵਾਲੇ ਅਸੁਰਾਂ ਤੋਂ ਵੱਡਾ ਕਰਦਾ ਹੈ। ਇਹ ਧਾਰਮਿਕ-ਕਾਵਿ ਕਥਨ ਹੈ, ਆਮ ਮਨੁੱਖੀ ਮੌਤ ਵਿਰੁੱਧ ਜ਼ਾਮਨੀ ਨਹੀਂ।')
note(230,'ਅਨੀਲ','Harbans Singh explains the local epithet through being beyond counting. The reading belongs to this closing refrain, not an assumed colour definition.','ਹਰਬੰਸ ਸਿੰਘ ਸਥਾਨਕ ਵਿਸ਼ੇਸ਼ਣ ਗਿਣਤੀ ਤੋਂ ਪਰੇ ਹੋਣ ਰਾਹੀਂ ਕਰਦੇ ਹਨ। ਅਰਥ ਇਸ ਅੰਤਲੀ ਟੇਕ ਦਾ ਹੈ, ਮੰਨੀ ਹੋਈ ਰੰਗ-ਪਰਿਭਾਸ਼ਾ ਨਹੀਂ।')
note(231,'ਤ੍ਰੈਣ ਤੰਤ','Pinned form retained beside the commentaries’ ਤੇਣ ਤੱਤ wording. The teaching follows the explicit measure-of-understanding phrase and leaves the precise variant relation open.','ਟੀਕਿਆਂ ਦੇ ਤੇਣ ਤੱਤ ਨਾਲ ਮੂਲ ਰੂਪ ਰੱਖਿਆ ਹੈ। ਸਿੱਖਿਆ ਸਪਸ਼ਟ ਜਥਾ ਮਤ ਵਾਲੇ ਪਦ ਨਾਲ ਰਹਿੰਦੀ ਅਤੇ ਸਹੀ ਪਾਠ-ਸਬੰਧ ਖੁੱਲ੍ਹਾ ਛੱਡਦੀ ਹੈ।')
note(232,'ਕਾਦਰ','The powerful or capable One in both local commentaries, placed beside Karim and Kirpal. These attributes refer to one praised Creator.','ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕਿਆਂ ਵਿੱਚ ਸਮਰੱਥ ਇੱਕ, ਜਿਸ ਨਾਲ ਕਰੀਮ ਅਤੇ ਕ੍ਰਿਪਾਲ ਹਨ। ਇਹ ਗੁਣ ਇੱਕੋ ਉਸਤਤ ਕੀਤੇ ਕਰਤੇ ਦੇ ਹਨ।')
note(233,'ਜਾਨੰਤ','The knowing subject differs: Harbans Singh’s arth has creatures knowing the One’s authority, while Sardara Singh has the One knowing creatures. Both are disclosed.','ਜਾਣਨ ਦਾ ਕਰਤਾ ਵੱਖ ਹੈ: ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਜੀਵ ਇੱਕ ਦਾ ਭੈ ਜਾਣਦੇ, ਸਰਦਾਰਾ ਸਿੰਘ ਵਿੱਚ ਇੱਕ ਜੀਵਾਂ ਨੂੰ ਜਾਣਦਾ ਹੈ। ਦੋਵੇਂ ਦੱਸੇ ਹਨ।')
note(234,'ਪਾਤ੍ਰ','Pinned ਪਾਤ੍ਰ is not replaced. Harbans Singh explains leaf-offering; Sardara Singh prints ਪਿਤ੍ਰ for ancestors and also records ਪਤ੍ਰ as a leaf variant.','ਮੂਲ ਪਾਤ੍ਰ ਬਦਲਿਆ ਨਹੀਂ। ਹਰਬੰਸ ਸਿੰਘ ਪੱਤੇ ਚੜ੍ਹਾਉਣਾ ਕਰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਪਿਤ੍ਰ ਛਾਪ ਕੇ ਵਡੇਰੇ ਲੈਂਦੇ ਅਤੇ ਪਤ੍ਰ ਪੱਤੇ ਵਾਲਾ ਭੇਦ ਵੀ ਦਿੰਦੇ ਹਨ।')
note(235,'ਅਨਾਸ','Both local explanations concern freedom from destruction. A namelessness sense used at another locus is not automatically carried into this stanza.','ਦੋਵੇਂ ਸਥਾਨਕ ਅਰਥ ਨਾਸ ਤੋਂ ਰਹਿਤਤਾ ਦੇ ਹਨ। ਕਿਸੇ ਹੋਰ ਥਾਂ ਦਾ ਨਾਂ-ਰਹਿਤ ਅਰਥ ਇਸ ਛੰਦ ਵਿੱਚ ਆਪੇ ਨਹੀਂ ਲਿਆਂਦਾ।')
note(236,'ਅੰਜਨ','The stain of Maya in the inspected explanations; bihin denies being stained. The closing presence with all prevents reading this as abandonment of creation.','ਵੇਖੇ ਅਰਥਾਂ ਵਿੱਚ ਮਾਇਆ ਦੀ ਮੈਲ; ਬਿਹੀਨ ਮੈਲ ਲੱਗਣਾ ਨਕਾਰਦਾ ਹੈ। ਅੰਤ ਦਾ ਸਭ ਨਾਲ ਸਾਥ ਇਸ ਨੂੰ ਸ੍ਰਿਸ਼ਟੀ ਛੱਡ ਜਾਣਾ ਨਹੀਂ ਬਣਨ ਦਿੰਦਾ।')
note(237,'ਏਕ ਧਰਮ','An exclusive fixed religious enclosure is denied. Sardara Singh expands the line through all dharams belonging to the One; ethical conduct is not declared valueless.','ਇਕੱਲਾ ਬੱਝਾ ਧਾਰਮਿਕ ਘੇਰਾ ਨਕਾਰਿਆ ਹੈ। ਸਰਦਾਰਾ ਸਿੰਘ ਸਾਰੇ ਧਰਮ ਇੱਕ ਦੇ ਹੋਣ ਰਾਹੀਂ ਖੋਲ੍ਹਦੇ ਹਨ; ਨੇਕ ਕਰਨੀ ਬੇਕਦਰ ਨਹੀਂ ਘੋਸ਼ਿਤ ਕੀਤੀ।')
note(238,'ਕਹਿ ਬਾਸ','A question about dwelling or location. The interrogative force is preserved; no geographical address is invented as the answer.','ਵਾਸ ਜਾਂ ਥਾਂ ਬਾਰੇ ਸਵਾਲ। ਪੁੱਛਣ ਦਾ ਭਾਵ ਰੱਖਿਆ ਹੈ; ਉੱਤਰ ਵਜੋਂ ਕੋਈ ਭੂਗੋਲਕ ਪਤਾ ਨਹੀਂ ਘੜਿਆ।')
note(239,'ਕਰਮ ਕਾਲ','Compressed action-and-death wording. The local arth relations differ, but both end with the One beyond mortality and caring for all creatures.','ਕਰਮ ਅਤੇ ਕਾਲ ਦੀ ਸੰਖੇਪ ਬੋਲੀ। ਸਥਾਨਕ ਅਰਥਾਂ ਦੇ ਸਬੰਧ ਵੱਖ ਹਨ, ਪਰ ਦੋਵੇਂ ਮੌਤ ਤੋਂ ਪਰੇ ਅਤੇ ਸਭ ਜੀਵ ਪਾਲਣ ਵਾਲੇ ਇੱਕ ਤੱਕ ਜਾਂਦੇ ਹਨ।')
note(240,'ਅਪਾਲ','Harbans Singh reads not requiring nurture. Sardara Singh prints ਅਪਾਰ and gives boundlessness; the two words are not silently equated.','ਹਰਬੰਸ ਸਿੰਘ ਪਾਲਣਾ ਦੀ ਲੋੜ ਤੋਂ ਰਹਿਤ ਲੈਂਦੇ ਹਨ। ਸਰਦਾਰਾ ਸਿੰਘ ਅਪਾਰ ਛਾਪ ਕੇ ਬੇਅੰਤਤਾ ਦਿੰਦੇ ਹਨ; ਦੋ ਪਦ ਚੁੱਪਚਾਪ ਇਕਸਾਰ ਨਹੀਂ ਕੀਤੇ।')
note(241,'ਦੋਖ','Harbans Singh’s local arth emphasizes the lowly person’s suffering, while Sardara Singh gives sins. Both senses are attributed at this locus.','ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਸਥਾਨਕ ਅਰਥ ਦੀਨ ਦੇ ਦੁੱਖ ਉੱਤੇ ਹੈ, ਸਰਦਾਰਾ ਸਿੰਘ ਪਾਪ ਦਿੰਦੇ ਹਨ। ਇਸੇ ਥਾਂ ਦੋਵੇਂ ਅਰਥ ਨਾਂ-ਸਹਿਤ ਹਨ।')
note(242,'ਪਾਨਿਹਾਰ','Water-bearer in Harbans Singh’s explanation, broadened to servant or attendant by Sardara Singh. The image places great beings in service.','ਹਰਬੰਸ ਸਿੰਘ ਦੇ ਅਰਥ ਵਿੱਚ ਪਾਣੀ ਭਰਨ ਵਾਲਾ, ਸਰਦਾਰਾ ਸਿੰਘ ਵਿੱਚ ਸੇਵਕ ਜਾਂ ਹਾਜ਼ਰ। ਬਿੰਬ ਵੱਡੀਆਂ ਹਸਤੀਆਂ ਨੂੰ ਸੇਵਾ ਵਿੱਚ ਰੱਖਦਾ ਹੈ।')
note(243,'ਕਲ ਕੇ','Harbans Singh reads past or future deeds; Sardara Singh prints ਕਲਿ and explains Kali-age beings. The pinned form is preserved with the difference visible.','ਹਰਬੰਸ ਸਿੰਘ ਬੀਤੇ ਜਾਂ ਆਉਣ ਵਾਲੇ ਕਰਮ ਲੈਂਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਕਲਿ ਛਾਪ ਕੇ ਕਲਜੁਗੀ ਜੀਵ ਕਰਦੇ ਹਨ। ਫ਼ਰਕ ਦੱਸਦਿਆਂ ਮੂਲ ਰੂਪ ਰੱਖਿਆ ਹੈ।')
note(244,'ਪਦਮਾਪਤਿ','Vishnu as the one who cannot find the far shore in both running explanations. The role differs from the Lord sought in love in the next stanza.','ਦੋਵੇਂ ਚੱਲਦੇ ਅਰਥਾਂ ਵਿੱਚ ਪਾਰ ਨਾ ਪਾਉਣ ਵਾਲਾ ਵਿਸ਼ਨੂੰ। ਭੂਮਿਕਾ ਅਗਲੇ ਛੰਦ ਵਿੱਚ ਪ੍ਰੇਮ ਨਾਲ ਲੱਭੇ ਪ੍ਰਭੂ ਤੋਂ ਵੱਖ ਹੈ।')
note(245,'ਪੂਰਨ ਪ੍ਰੇਮ','Complete love, set against proud self-assertion and exhaustive accounting. The final question makes this a relation of devotion rather than a means of possession.','ਪੂਰਾ ਪ੍ਰੇਮ, ਹੰਕਾਰੀ ਮੈਂ ਅਤੇ ਪੂਰਾ ਲੇਖਾ ਲਾਉਣ ਦੇ ਸਾਹਮਣੇ। ਅੰਤਲਾ ਸਵਾਲ ਇਸ ਨੂੰ ਭਗਤੀ ਦਾ ਸਬੰਧ ਬਣਾਉਂਦਾ ਹੈ, ਮਾਲਕੀ ਦਾ ਸਾਧਨ ਨਹੀਂ।')
note(246,'ਅਨਾਤਮ','Both sources give an atma-absence gloss; Harbans Singh qualifies it by saying the One is not a finite jeev. That qualification is retained.','ਦੋਵੇਂ ਸਰੋਤ ਆਤਮਾ-ਰਹਿਤ ਪਦਾਰਥ ਦਿੰਦੇ ਹਨ; ਹਰਬੰਸ ਸਿੰਘ ਇੱਕ ਦੇ ਸੀਮਿਤ ਜੀਵ ਨਾ ਹੋਣ ਨਾਲ ਖੋਲ੍ਹਦੇ ਹਨ। ਉਹ ਯੋਗਤਾ ਰੱਖੀ ਹੈ।')
note(247,'ਅਛੈ','The pinned form differs from the commentaries’ ਅਛੇ at this position, where they explain namelessness. The difference is explicit rather than normalized.','ਮੂਲ ਰੂਪ ਇਸ ਥਾਂ ਟੀਕਿਆਂ ਦੇ ਅਛੇ ਤੋਂ ਵੱਖ ਹੈ, ਜਿਸ ਦਾ ਉਹ ਨਾਂ-ਰਹਿਤ ਅਰਥ ਕਰਦੇ ਹਨ। ਫ਼ਰਕ ਸਪਸ਼ਟ ਹੈ, ਇਕਸਾਰ ਨਹੀਂ ਕੀਤਾ।')
note(248,'ਜਲ ਜੋਗਨ','Harbans Singh reads spirit beings or churels; Sardara Singh reads creatures living in water. These are named alternatives, not a blended definition.','ਹਰਬੰਸ ਸਿੰਘ ਜਲ-ਜੋਗਣਾਂ ਜਾਂ ਚੁੜੇਲਾਂ, ਸਰਦਾਰਾ ਸਿੰਘ ਜਲ ਵਿੱਚ ਰਹਿੰਦੇ ਜੀਵ ਲੈਂਦੇ ਹਨ। ਇਹ ਨਾਂਵਾਲੇ ਵਿਕਲਪ ਹਨ, ਰਲੀ ਪਰਿਭਾਸ਼ਾ ਨਹੀਂ।')
note(249,'ਖੁਜੀਆ','Seekers or searchers in both local explanations. Their exhaustion marks the limit of exhaustive grasp, not a prohibition on inquiry.','ਦੋਵੇਂ ਸਥਾਨਕ ਅਰਥਾਂ ਵਿੱਚ ਖੋਜੀ। ਉਨ੍ਹਾਂ ਦਾ ਥੱਕਣਾ ਪੂਰੀ ਪਕੜ ਦੀ ਹੱਦ ਹੈ, ਖੋਜ ਉੱਤੇ ਮਨਾਹੀ ਨਹੀਂ।')
note(250,'ਰੁਮਨਾ ਰਿਖ','Identified as Lomash Rishi in both commentaries. The lesson reports that identification without adding an unsourced life story.','ਦੋਵੇਂ ਟੀਕਿਆਂ ਵਿੱਚ ਲੋਮਸ਼ ਰਿਸ਼ੀ ਨਾਲ ਪਛਾਣਿਆ ਹੈ। ਸਿੱਖਿਆ ਉਹ ਪਛਾਣ ਦੱਸਦੀ ਹੈ, ਬੇਸਰੋਤਾ ਜੀਵਨ-ਕਥਾ ਨਹੀਂ ਜੋੜਦੀ।')
note(251,'ਨ ਸੰਗਿ ਤਿਹਾਰੇ','Harbans Singh’s arth affirms presence with the hearer; Sardara Singh denies a companion. The pinned negative phrase remains, with the parsing difference disclosed.','ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਅਰਥ ਸੁਣਨ ਵਾਲੇ ਨਾਲ ਹਾਜ਼ਰੀ ਪੱਕੀ ਕਰਦਾ ਹੈ; ਸਰਦਾਰਾ ਸਿੰਘ ਸੰਗੀ ਨਕਾਰਦੇ ਹਨ। ਜੋੜ ਦਾ ਫ਼ਰਕ ਦੱਸਦਿਆਂ ਮੂਲ ਨਕਾਰ-ਪਦ ਰਹਿੰਦਾ ਹੈ।')
note(252,'ਕੇਸ ਧਰੇ','Sardara Singh describes ascetic matted locks. Harbans Singh rejects contempt for natural hair and develops artificial or attached ascetic hair. The source word is unchanged.','ਸਰਦਾਰਾ ਸਿੰਘ ਤਪਸੀ ਜਟਾਵਾਂ ਦੱਸਦੇ ਹਨ। ਹਰਬੰਸ ਸਿੰਘ ਕੁਦਰਤੀ ਕੇਸਾਂ ਦੀ ਨਿਰਾਦਰੀ ਨਕਾਰ ਕੇ ਬਣਾਉਟੀ ਜਾਂ ਲਾਏ ਤਪਸੀ ਕੇਸ ਖੋਲ੍ਹਦੇ ਹਨ। ਸਰੋਤ ਦਾ ਪਦ ਅਬਦਲ ਹੈ।')
note(253,'ਅਵਸਾਨ','Both local glosses use awareness or understanding. A familiar modern sense of ending should not displace this stanza’s gift-of-understanding context.','ਦੋਵੇਂ ਸਥਾਨਕ ਪਦਾਰਥ ਸੁਰਤ ਜਾਂ ਮਤਿ ਲੈਂਦੇ ਹਨ। ਅੰਤ ਵਾਲਾ ਜਾਣਿਆ ਆਧੁਨਿਕ ਅਰਥ ਇਸ ਛੰਦ ਦੀ ਸਮਝ ਦੀ ਦਾਤ ਦੇ ਸੰਦਰਭ ਦੀ ਥਾਂ ਨਾ ਲਵੇ।')
note(254,'ਦ੍ਰਿੜਵੈ','Both commentaries connect this pinned people-name with Dravid peoples. The identification is attributed and does not alter the original spelling.','ਦੋਵੇਂ ਟੀਕੇ ਇਸ ਮੂਲ ਲੋਕ-ਨਾਂ ਨੂੰ ਦ੍ਰਾਵਿੜ ਲੋਕਾਂ ਨਾਲ ਜੋੜਦੇ ਹਨ। ਪਛਾਣ ਨਾਂ-ਸਹਿਤ ਹੈ ਅਤੇ ਮੂਲ ਲਿਖਤ ਨਹੀਂ ਬਦਲਦੀ।')
note(255,'ਮਚੀਨ','Harbans Singh identifies Manchuria; Sardara Singh identifies a Burma region adjoining China. The exact geography is not silently settled.','ਹਰਬੰਸ ਸਿੰਘ ਮਾਨਚੂਰੀਆ, ਸਰਦਾਰਾ ਸਿੰਘ ਚੀਨ ਨਾਲ ਲੱਗਦਾ ਬਰਮਾ ਦਾ ਇਲਾਕਾ ਪਛਾਣਦੇ ਹਨ। ਸਹੀ ਭੂਗੋਲ ਚੁੱਪਚਾਪ ਨਿਸ਼ਚਿਤ ਨਹੀਂ ਕੀਤਾ।')
note(256,'ਚੀਟੀ ਕੀ ਚਿੰਘਾਰ','The ant’s tiny cry is heard first in the pinned contrast. Harbans Singh reports another reading, but no third textual witness was independently inspected.','ਮੂਲ ਭੇਦ ਵਿੱਚ ਕੀੜੀ ਦੀ ਨਿੱਕੀ ਪੁਕਾਰ ਪਹਿਲਾਂ ਸੁਣੀ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਹੋਰ ਪੜ੍ਹਤ ਦੀ ਖ਼ਬਰ ਦਿੰਦੇ ਹਨ, ਪਰ ਤੀਜਾ ਪਾਠਕ ਗਵਾਹ ਵੱਖ ਨਹੀਂ ਵੇਖਿਆ।')
note(257,'ਮਹਾਦੀਨ','Both local commentaries identify Muhammad. The repeated kete frames a poetic multiplicity and does not authorize contempt for a religious community.','ਦੋਵੇਂ ਸਥਾਨਕ ਟੀਕੇ ਮੁਹੰਮਦ ਨਾਲ ਪਛਾਣਦੇ ਹਨ। ਮੁੜਦਾ ਕੇਤੇ ਕਾਵਿ ਦੀ ਅਨੇਕਤਾ ਬਣਾਉਂਦਾ ਹੈ ਅਤੇ ਕਿਸੇ ਧਾਰਮਿਕ ਭਾਈਚਾਰੇ ਦੀ ਨਿਰਾਦਰੀ ਦਾ ਆਧਾਰ ਨਹੀਂ।')
note(258,'ਜੰਤ੍ਰ ਹੂੰ','Pinned ਜੰਤ੍ਰ differs from the printed ਜੰਤੁ explained through living embodiment. The distinction remains open and no source row is corrected.','ਮੂਲ ਜੰਤ੍ਰ ਛਪੇ ਜੰਤੁ ਤੋਂ ਵੱਖ ਹੈ, ਜਿਸ ਨੂੰ ਜੀਵ ਜਾਂ ਦੇਹ ਰਾਹੀਂ ਕੀਤਾ ਹੈ। ਭੇਦ ਖੁੱਲ੍ਹਾ ਹੈ ਅਤੇ ਕੋਈ ਮੂਲ ਪੰਕਤੀ ਸੋਧੀ ਨਹੀਂ।')
note(259,'ਸਿਧਤਾ','Harbans Singh reads liberation, Sardara Singh accomplishment or success. These local alternatives are distinguished within the stanza’s exploratory comparisons.','ਹਰਬੰਸ ਸਿੰਘ ਮੁਕਤੀ, ਸਰਦਾਰਾ ਸਿੰਘ ਸਫਲਤਾ ਲੈਂਦੇ ਹਨ। ਛੰਦ ਦੀਆਂ ਖੋਜੀ ਉਪਮਾਵਾਂ ਵਿੱਚ ਇਹ ਸਥਾਨਕ ਵਿਕਲਪ ਵੱਖ ਹਨ।')
note(260,'ਬ੍ਰਿਧਤਾ','The pinned word differs from the sources’ ਬਿਧਤਾ, explained as greatness. Growth or increase is provisional for the retained spelling; qualified review is still required.','ਮੂਲ ਪਦ ਸਰੋਤਾਂ ਦੇ ਬਿਧਤਾ ਤੋਂ ਵੱਖ ਹੈ, ਜਿਸ ਦਾ ਅਰਥ ਵਡਿਆਈ ਹੈ। ਰੱਖੀ ਲਿਖਤ ਲਈ ਵਾਧਾ ਆਰਜ਼ੀ ਹੈ; ਯੋਗ ਸਮੀਖਿਆ ਬਾਕੀ ਹੈ।')
note(261,'ਇਸਤ੍ਰੀ ਹੈਂ ਨ ਨਰੁ ਹੈਂ','Both inspected arths read neither woman nor man. This denies a limiting description of the Divine rather than diminishing human gendered lives.','ਦੋਵੇਂ ਵੇਖੇ ਅਰਥ ਨਾ ਇਸਤ੍ਰੀ ਨਾ ਪੁਰਖ ਲੈਂਦੇ ਹਨ। ਇਹ ਪ੍ਰਭੂ ਦੇ ਬੰਨ੍ਹਦੇ ਵਰਣਨ ਦਾ ਨਕਾਰ ਹੈ, ਮਨੁੱਖੀ ਲਿੰਗੀ ਜੀਵਨਾਂ ਨੂੰ ਘੱਟ ਕਰਨਾ ਨਹੀਂ।')
note(262,'ਆਸਾ ਤੇ ਅਨਾਸ','Harbans Singh reads the One as desire-free; Sardara Singh reads seekers losing hope of reaching the end. The different actors remain explicit.','ਹਰਬੰਸ ਸਿੰਘ ਇੱਕ ਨੂੰ ਇੱਛਾ-ਰਹਿਤ, ਸਰਦਾਰਾ ਸਿੰਘ ਖੋਜੀਆਂ ਨੂੰ ਪਾਰ ਪਾਉਣ ਦੀ ਆਸ ਛੱਡਦੇ ਲੈਂਦੇ ਹਨ। ਵੱਖ ਕਰਤਾ ਸਪਸ਼ਟ ਹਨ।')
note(263,'ਕੁਬਿਧਿਤਾ','The corrective reading follows Sardara Singh’s bad-understanding gloss. Harbans Singh’s running sentence diverges, and that difference is discussed in Deep.','ਸੁਧਾਰਕ ਪੜ੍ਹਤ ਸਰਦਾਰਾ ਸਿੰਘ ਦੇ ਪੁੱਠੀ ਮੱਤ ਅਰਥ ਨਾਲ ਹੈ। ਹਰਬੰਸ ਸਿੰਘ ਦਾ ਚੱਲਦਾ ਵਾਕ ਵੱਖ ਹੈ, ਜਿਸ ਦਾ ਫ਼ਰਕ ਡੂੰਘੇ ਪੱਧਰ ਉੱਤੇ ਹੈ।')
note(264,'ਕੀਰਤਿ','Fame or praise is the subject disclosed at the end of the extended light, material and flower comparisons. The places are settings of that poetic spread.','ਚਾਨਣ, ਪਦਾਰਥ ਅਤੇ ਫੁੱਲਾਂ ਦੀਆਂ ਲੰਮੀਆਂ ਉਪਮਾਵਾਂ ਦੇ ਅੰਤ ਖੁੱਲ੍ਹਦਾ ਵਿਸ਼ਾ ਜਸ ਜਾਂ ਉਸਤਤ ਹੈ। ਥਾਵਾਂ ਉਸ ਕਾਵਿ-ਪਸਾਰੇ ਦੇ ਖੇਤਰ ਹਨ।')
note(265,'ਹਰ ਹਾਰ','Both commentaries use Shiva’s white serpent garland to explain the luminous comparison. It belongs to the keerti imagery rather than a literal Divine body.','ਦੋਵੇਂ ਟੀਕੇ ਉਜਲੀ ਉਪਮਾ ਲਈ ਸ਼ਿਵ ਦਾ ਚਿੱਟਾ ਸੱਪ-ਹਾਰ ਲੈਂਦੇ ਹਨ। ਇਹ ਕੀਰਤਿ ਦੇ ਬਿੰਬਾਂ ਦਾ ਹਿੱਸਾ ਹੈ, ਪ੍ਰਭੂ ਦੀ ਸ਼ਾਬਦਿਕ ਦੇਹ ਨਹੀਂ।')
note(266,'ਦੁਰੰਗੀ','Harbans Singh gives a conduct-based interpretation; Sardara Singh gives a complexion-based geographical reading. Neither is adopted as a trait of present-day people.','ਹਰਬੰਸ ਸਿੰਘ ਚਾਲ-ਚਲਣ ਵਾਲੀ ਪੜ੍ਹਤ ਦਿੰਦੇ ਹਨ; ਸਰਦਾਰਾ ਸਿੰਘ ਰੰਗਤ-ਸਬੰਧੀ ਭੂਗੋਲਕ ਪੜ੍ਹਤ। ਕਿਸੇ ਨੂੰ ਅੱਜ ਦੇ ਲੋਕਾਂ ਦਾ ਸੁਭਾਵ ਨਹੀਂ ਮੰਨਿਆ।')

PAGES={
 211:[195,196],212:[196,197],213:[197,198],214:[198,199],215:[199,200],
 216:[200,201],217:[201,202],218:[202],219:[202,203],220:[203,204],
 221:[204,205],222:[205,206],223:[206,207],224:[207,208],225:[208],
 226:[209],227:[209,210],228:[210,211],229:[211,212],230:[212,213],
 231:[213],232:[213,214],233:[214],234:[214],235:[214,215],236:[215],
 237:[215],238:[215,216],239:[216],240:[216],241:[216,217],242:[217],
 243:[217,218],244:[218,219],245:[219,220],246:[220,221],247:[221],
 248:[221,222],249:[222,223],250:[223,224],251:[224],252:[224,225],
 253:[225,226],254:[226,227],255:[227,228],256:[228],257:[228,229],
 258:[229,230],259:[230,231],260:[231,232],261:[232,233],262:[233],
 263:[233,234],264:[234,235],265:[235,236,237],266:[237]
}
S_PAGES={
 **{n:[42] for n in range(211,217)},217:[42,43],
 **{n:[43] for n in range(218,231)},
 231:[43],232:[43,44],**{n:[44] for n in range(233,240)},240:[44,45],241:[45],242:[45],
 243:[45,46],244:[46],245:[46,47],246:[47],247:[47],248:[47,48],249:[48],250:[48,49],251:[49],252:[49],
 253:[49],254:[49,50],255:[50],256:[50],257:[50,51],258:[51],259:[51],260:[51],
 261:[51,52],262:[52],263:[52],264:[52,53],265:[53],266:[53]
}
S_PRINTED={42:[80,81],43:[82,83],44:[84,85],45:[86,85],46:[86,87],47:[88,87],48:[88,89],49:[90,91],50:[92,93],51:[94,95],52:[96,97],53:[98,99],54:[100]}
HURL='https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Darshan.by.Giani.Harbans.Singh.(GurmatVeechar.com).pdf'
SURL='https://gurmatveechar.com/books/Steeks_and_Teekas/Akal.Ustat.Steek.by.Sardara.Singh.(GurmatVeechar.com).pdf'
H_SHA='8e67085d8a0fde79e5e86fd447e2b4fd94eb244dc1636e747478112a397b1aef'
S_SHA='838ba9136d53f47b90f95984e465c015cf791a829097bd8f1f2ee0c556a9edfa'

def refs(n):
    pages=sorted(set(S_PAGES[n]+([42] if n<=230 else [])))
    return ['original',f'h-{n}']+[f's-{p}' for p in pages]

def para(text,line_ids,source_ids):
    return {'text':text,'lineIds':line_ids,'sourceIds':source_ids}

def assemble():
    checkpoint=json.loads((BASE/'research/dasam-akal-ustat-211-271-research-checkpoint.json').read_text())
    inspected=checkpoint['inspectionCompletedAt']
    assert set(DATA)==set(range(211,267))
    assert set(PAGES)==set(DATA)==set(S_PAGES)
    assert len(NOTES)==56
    pending=[]
    for uid,first,last,te,tp,ren,rpa in GROUPS:
        path=BASE/f'drafts/dasam/{uid}.json'
        assert not path.exists(),f'Refusing to overwrite authored/reviewed draft: {path}'
        template=next(t for t in checkpoint['templates'] if t['id']==uid)
        raw=Path(template['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==template['rawSha256']
        d=json.loads(raw)
        assert d['identity']==template['identity'] and not d['sections']
        d['title']={'en':te,'pa':tp}
        d['author']={'name':'ChatGPT — original source-grounded bilingual draft; independent and qualified reviews pending','method':'ORIGINAL_SOURCE_GROUNDED_EXPLANATION'}
        for n in range(first,last+1):
            pp=PAGES[n]
            d['sources'].append({'id':f'h-{n}','kind':'COMMENTARY','label':'Giani Harbans Singh — Akal Ustat Darshan',
              'url':HURL,'locator':f'Cumulative Chhand {n}; complete PDF pages '+', '.join(map(str,pp))+'; printed pages '+', '.join(str(p-5) for p in pp)+f'. Full pages visually read, including stanza, padarth, arth, continuations and local notes. PDF SHA-256 {H_SHA}.',
              'inspection':'AUTHOR_REPORTS_INSPECTED','inspectedAt':inspected})
        for page in sorted({p for n in range(first,last+1) for p in S_PAGES[n]}|({42} if first==211 else set())):
            affected=[n for n in range(first,last+1) if page in S_PAGES[n]]
            roles=(
                'For Chhands 211–230 this is a printed-text witness only; the note on PDF 42 printed page 80 expressly withholds local arth and reports an attribution/placement dispute. No lexical agreement with Harbans Singh is claimed.'
                if first==211 else
                'Cited for local original text, padarth and arth, including continuations. Exact per-stanza coverage is preserved in the cohort receipt.'
            )
            d['sources'].append({'id':f's-{page}','kind':'COMMENTARY','label':'Sardara Singh — Akal Ustat Steek'+('; printed witness and reservation' if first==211 else ''),
              'url':SURL,'locator':f'Complete PDF spread {page}; actual printed pages '+', '.join(map(str,S_PRINTED[page]))+'. Fully visually read including local notes. '+(f'Local cited Chhands: {", ".join(map(str,affected))}. ' if affected else '')+roles+f' Duplicate/reordered printed pages are retained as scanned. PDF SHA-256 {S_SHA}.',
              'inspection':'AUTHOR_REPORTS_INSPECTED','inspectedAt':inspected})
        assert len(d['sources'])<=32
        rows=d['original']['lines']
        assert len(rows)==1+4*(last-first+1)
        heading=HEADINGS[uid]
        heading_refs=[s['id'] for s in d['sources']]
        d['sections']=[{'id':'heading','title':heading['title'],'lineIds':[rows[0]['id']],
          **{level:[para(heading[level],[rows[0]['id']],heading_refs)] for level in ['simple','detailed','deep']}}]
        for n in range(first,last+1):
            lines=rows[1+(n-first)*4:1+(n-first+1)*4]
            lids=[row['id'] for row in lines];data=DATA[n]
            assert str(n).translate(str.maketrans('0123456789','੦੧੨੩੪੫੬੭੮੯')) in lines[-1]['text']
            d['sections'].append({'id':f'chhand-{n}','title':{'en':f'Chhand {n} — '+data['title']['en'],'pa':f'ਛੰਦ {n} — '+data['title']['pa']},
              'lineIds':lids,'simple':[para(data['simple'],lids,refs(n))],
              'detailed':[para(data['detailed'][0],lids[:2],refs(n)),para(data['detailed'][1],lids[2:],refs(n))],
              'deep':[para(data['deep'],lids,refs(n))]})
        d['wordNotes']=[]
        for n,term,en,pa in NOTES:
            if not first<=n<=last:continue
            lines=rows[1+(n-first)*4:1+(n-first+1)*4]
            found=[line for line in lines if term in line['text']]
            assert len(found)==1,(n,term)
            d['wordNotes'].append({'lineId':found[0]['id'],'term':term,'meaning':{'en':en,'pa':pa},'sourceIds':refs(n)})
        d['reflection']={'en':ren,'pa':rpa}
        assert d['publicationAllowed'] is False and set(d['review'].values())=={'PENDING'}
        assert d['rights']=={'kind':'ORIGINAL_EXPLANATION','copiedModernCommentary':False}
        pending.append((path,d))
    for path,d in pending:
        path.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
        print(d['identity']['unitId'],len(d['original']['lines']),len(d['sections']),len(d['sources']),len(d['wordNotes']))

if __name__=='__main__': assemble()
