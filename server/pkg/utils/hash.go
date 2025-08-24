package utils

/*
 * HashRing implements a consistent hashing ring,
 * which maps keys to nodes in a way that minimizes re-distribution when nodes are added or removed.
 */

import (
	"hash/fnv"
	"slices"
	"sort"
)

type HashRing struct {
	nodes   []uint32
	nodeMap map[uint32]string
}

func NewHashRing() *HashRing {
	hr := &HashRing{nodeMap: make(map[uint32]string)}
	return hr
}

func (hr *HashRing) Add(id string) {
	hash := hashFunc(id)
	hr.nodes = append(hr.nodes, hash)
	hr.nodeMap[hash] = id
	slices.Sort(hr.nodes)
}

func (hr *HashRing) Get(bucket string) string {
	hash := hashFunc(bucket)
	// Binary search for first node >= h
	idx := sort.Search(len(hr.nodes), func(i int) bool { return hr.nodes[i] >= hash })
	if idx == len(hr.nodes) {
		idx = 0 // wrap around
	}
	return hr.nodeMap[hr.nodes[idx]]
}

func (hr *HashRing) Remove(id string) {
	hash := hashFunc(id)
	idx := sort.Search(len(hr.nodes), func(i int) bool { return hr.nodes[i] >= hash })
	if idx < len(hr.nodes) && hr.nodes[idx] == hash {
		// Remove the node if it exists
		hr.nodes = append(hr.nodes[:idx], hr.nodes[idx+1:]...)
		delete(hr.nodeMap, hash)
	}
}

// Computes a 32-bit FNV-1a hash of the input string.
func hashFunc(s string) uint32 {
	h := fnv.New32a()
	h.Write([]byte(s))
	return h.Sum32()
}
