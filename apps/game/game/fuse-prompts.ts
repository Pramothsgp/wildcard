// Short Fuse: the letter groups a word has to contain. Every three-letter group is in at least 400
// dictionary words and every two-letter group in at least 1,200, so each can be played many times over.
// ponytail: a fixed list worked out once from the dictionary in fuse-words.ts (count the words holding
// each 2- and 3-letter group, keep the common ones). Work it out again if the dictionary changes.
export const PROMPTS = [
  "ab ac ad ag ai al am an ap ar as at ba be bi bl bo ca ce ch ci ck co cr ct cu",
  "de di do ds ea ec ed ee el em en ep er es et fi ga ge gi gr ha he hi ia ic id",
  "ie ig il im in io ir is it iv iz ke ki la le li ll lo ls lu ly ma me mi mo mp",
  "na nc nd ne ng ni no ns nt oc og ol om on oo op or os ot ou ow pa pe ph pi pl",
  "po pr qu ra rd re ri ro rs rt ru sa sc se sh si so sp ss st su ta te th ti to",
  "tr ts tt tu ul um un ur us ut ve vi wa ze abl ack act age ain ali all anc and ang ani ans",
  "ant app ard ari art ast ate ath ati ato att ber ble cal car cat cen ces cha che chi cke com con cor cti",
  "ded den der des din dis ead ear eat eco ect edi ele eli ell ely eme enc end ene ens ent era ere eri ers",
  "ert ess est ete eti for ful gen ger ght gin gra han har hea hed her hes hin ial iat ica ici ick ide ier",
  "ies ifi igh ili ill imp ina inc ind ine ing ini ins int ion iou isa ise ish isi ism ist ita ite iti ity",
  "ive ize ker kin lan lar lat led ler les lic lie lin lis lit liz lle lli lly log man mat men mer min mis",
  "mon nal nat nce nde ndi ned ner nes nge ngl ngs nin nis non nta nte nti ntr nts ock oli oll olo ome omp",
  "ona one oni ons ont ore ori ors ort oun our ous out ove par ped per pin pla pos ppe pre pri pro qui rac",
  "ral ran rat rea rec red ree ren rep res ret ria ric rie rin ris rit ron rou rti scr sed ser ses she shi",
  "sio sly spe sse ssi sta ste sti sto str sts tal tan tat tch ted ten ter tes the tic tie tin tio tis tiv",
  "tor tra tre tri tro tte tur ula unc und unt ure use ust vel ven ver zin",
].join(" ").split(" ");
