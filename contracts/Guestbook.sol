// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Guestbook
 * @dev Buku Tamu Digital & Ulasan Publik On-Chain (tanpa perhitungan ETH/Wei yang rumit)
 */
contract Guestbook {
    struct Pesan {
        uint256 id;
        address pengirim;
        string nama;
        uint8 rating; // 1 sampai 5 bintang
        string isiPesan;
        uint256 waktu;
    }

    Pesan[] private daftarPesan;

    event PesanBaru(
        uint256 indexed id,
        address indexed pengirim,
        string nama,
        uint8 rating,
        string isiPesan,
        uint256 waktu
    );

    function tulisPesan(
        string memory _nama,
        uint8 _rating,
        string memory _isiPesan
    ) external {
        require(bytes(_isiPesan).length > 0, "Pesan atau ulasan tidak boleh kosong");
        require(_rating >= 1 && _rating <= 5, "Rating harus antara 1 sampai 5");

        string memory namaPengirim = bytes(_nama).length > 0 ? _nama : "Anonim";
        uint256 idBaru = daftarPesan.length + 1;

        daftarPesan.push(Pesan({
            id: idBaru,
            pengirim: msg.sender,
            nama: namaPengirim,
            rating: _rating,
            isiPesan: _isiPesan,
            waktu: block.timestamp
        }));

        emit PesanBaru(idBaru, msg.sender, namaPengirim, _rating, _isiPesan, block.timestamp);
    }

    function ambilSemuaPesan() external view returns (Pesan[] memory) {
        return daftarPesan;
    }

    function totalPesan() external view returns (uint256) {
        return daftarPesan.length;
    }
}
