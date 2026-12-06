#!/bin/zsh
# ~8 s test take: sync marker, open catalog, open a product.
source "${0:A:h}/lib.sh"
# prep (before recording): app on catalog, Flocon Network tab with an emptied list
resolve NOVA text "Nova ANC Headphones"
sync_marker
cue 1.0 "DEVICE: tap Nova ANC Headphones"; tap_at NOVA
cue 6.0 "END"
